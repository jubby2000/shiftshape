'use client';
import { useEffect, useState } from 'react';
import { CalendarDate, Time, type DateValue } from '@internationalized/date';
import {
  AvatarGroup, Box, Button, Calendar, Card, Column, DatePicker, Dialog, EmptyState, Heading, Icon, IconButton, List, Popover, Row, Select,
  Spacer, Text, TextField, TimeField, toast,
} from '@shiftshape/core';
import { createEvent, deleteEvent, listEvents } from '../api';
import { fmtDate, fmtTime, seedMembers, type EventItem } from '../data';
import { useMutation, useQuery } from '../hooks';
import { ErrorAlert, Page, SkeletonRows, type ScreenProps } from '../shared';

type Range = { start: DateValue; end: DateValue };

export default function CalendarScreen({ intent, clearIntent }: ScreenProps) {
  const q = useQuery('events', listEvents);
  const [range, setRange] = useState<Range>({ start: new CalendarDate(2026, 12, 8), end: new CalendarDate(2026, 12, 18) });
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState<DateValue | null>(new CalendarDate(2026, 12, 14));
  const [time, setTime] = useState<Time | null>(new Time(10, 30));
  const [duration, setDuration] = useState<string>('30');
  const [place, setPlace] = useState<string>('Zoom');

  useEffect(() => {
    if (intent === 'schedule') {
      setOpen(true);
      clearIntent();
    }
  }, [intent, clearIntent]);

  const create = useMutation(() =>
    createEvent({
      title: title.trim(),
      date: date!.toString(),
      time: `${String(time!.hour).padStart(2, '0')}:${String(time!.minute).padStart(2, '0')}`,
      durationMin: Number(duration),
      location: place,
      attendeeIds: ['u1', 'u2'],
      notes: 'Scheduled from the Orbit calendar.',
    }),
  );
  const remove = useMutation((id: string) => deleteEvent(id));

  const inRange = (q.data ?? []).filter((e) => e.date >= range.start.toString() && e.date <= range.end.toString());
  const label = `${fmtDate(range.start.toString())} – ${fmtDate(range.end.toString())}`;

  return (
    <Page>
      <Row gap="sm" wrap>
        <Column gap="3xs" grow>
          <Heading level={1} size="lg">Calendar</Heading>
          <Text tone="muted">Pick a range to filter the agenda.</Text>
        </Column>
        <Button iconStart={<Icon name="add" />} onPress={() => setOpen(true)}>Schedule meeting</Button>
      </Row>

      <Row gap="lg" align="start" wrap>
        <Box className="w-[400px] max-w-full shrink-0">
          <Card>
            <Calendar aria-label="Agenda range" isRange rangeValue={range} onRangeChange={setRange} />
          </Card>
        </Box>
        <Column gap="sm" grow className="min-w-[300px] flex-1">
          <Row gap="xs">
            <Heading level={2} size="md">Upcoming</Heading>
            <Spacer />
            <Text tone="muted" size="sm">{label}</Text>
          </Row>
          {q.error ? (
            <ErrorAlert error={q.error} onRetry={q.refetch} title="Could not load events" />
          ) : q.isLoading ? (
            <SkeletonRows rows={4} />
          ) : inRange.length === 0 ? (
            <EmptyState icon={<Icon name="calendar" />} title="Nothing scheduled" description="No meetings in this range. Pick other dates or schedule one." action={<Button variant="outline" onPress={() => setOpen(true)}>Schedule meeting</Button>} />
          ) : (
            <List
              aria-label="Upcoming events"
              items={inRange.map((e) => ({
                id: e.id,
                title: e.title,
                subtitle: `${fmtDate(e.date)} · ${fmtTime(e.time)} · ${e.durationMin} min · ${e.location}`,
                leading: <Icon name="calendar" />,
                trailing: <EventPopover event={e} onDelete={() => remove.mutate(e.id, {
                  onSuccess: () => { q.refetch(); toast({ title: 'Event deleted', description: e.title }); },
                  onError: (err) => toast({ title: 'Could not delete event', description: err.message, tone: 'critical' }),
                })} />,
              }))}
            />
          )}
        </Column>
      </Row>

      <Dialog
        trigger={<></>}
        isOpen={open}
        onOpenChange={setOpen}
        title="Schedule meeting"
        description="Priya and you are added as attendees. Invite more people after saving."
        size="md"
        primaryAction={{
          label: create.isPending ? 'Scheduling…' : 'Schedule',
          onPress: (close) => {
            if (!title.trim() || !date || !time) return toast({ title: 'Title, date and time are required', tone: 'warning' });
            create.mutate(undefined, {
              onSuccess: (e) => {
                close();
                setTitle('');
                q.refetch();
                toast({ title: 'Meeting scheduled', description: `${e.title} · ${fmtDate(e.date)} at ${fmtTime(e.time)}`, tone: 'positive' });
              },
              onError: (err) => toast({ title: 'Could not schedule meeting', description: err.message, tone: 'critical' }),
            });
          },
        }}
        secondaryAction={{ label: 'Cancel' }}
      >
        <Column gap="md">
          <TextField label="Title" placeholder="e.g. Atlas release readiness" value={title} onChange={setTitle} autoFocus isRequired />
          <DatePicker label="Date" value={date} onChange={setDate} minValue={new CalendarDate(2026, 12, 8)} isRequired />
          <Row gap="md" align="start">
            <TimeField label="Start time" value={time} onChange={setTime} hourCycle={12} isRequired />
            <Select
              label="Duration"
              selectedKey={duration}
              onSelectionChange={(k) => setDuration(String(k))}
              items={['15', '30', '45', '60', '90'].map((m) => ({ id: m, label: `${m} min` }))}
            />
          </Row>
          <Select
            label="Location"
            selectedKey={place}
            onSelectionChange={(k) => setPlace(String(k))}
            items={['Zoom', 'Room Aurora', 'Room Nova', 'Cafe Ostra, Boulder'].map((m) => ({ id: m, label: m }))}
          />
        </Column>
      </Dialog>
    </Page>
  );
}

function EventPopover({ event: e, onDelete }: { event: EventItem; onDelete: () => void }) {
  return (
    <Popover
      title={e.title}
      placement="bottom"
      trigger={<IconButton variant="ghost" size="sm" icon={<Icon name="info" />} aria-label={`Details for ${e.title}`} />}
    >
      <Column gap="sm">
        <Text size="sm" tone="muted">{fmtDate(e.date, true)} · {fmtTime(e.time)} · {e.durationMin} min</Text>
        <Text size="sm">{e.notes}</Text>
        <Row gap="xs">
          <Icon name="folder" size={16} />
          <Text size="sm">{e.location}</Text>
        </Row>
        <AvatarGroup size="sm" max={5} people={e.attendeeIds.map((id) => ({ name: seedMembers.find((m) => m.id === id)?.name ?? '?' }))} />
        <Row gap="xs">
          <Button size="sm" variant="outline" tone="critical" iconStart={<Icon name="trash" />} onPress={onDelete}>Delete</Button>
        </Row>
      </Column>
    </Popover>
  );
}
