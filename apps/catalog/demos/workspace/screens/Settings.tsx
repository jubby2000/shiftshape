'use client';
import { useEffect, useState, type ReactNode } from 'react';
import {
  Alert, Badge, Button, Checkbox, ColorPicker, Column, Dialog, Heading, Icon, IconButton, Link, NumberField, OtpField, RadioGroup, Row,
  SegmentedControl, Separator, Skeleton, Slider, Surface, Switch, Text, TextField, Tooltip, toast,
} from '@shiftshape/core';
import { getSettings, saveSettings, setSim, useSim, verifyOtp, type SimMode } from '../api';
import type { Settings } from '../data';
import { useMutation, useQuery } from '../hooks';
import { ErrorAlert, Page, type ScreenProps } from '../shared';

function Section({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <Surface variant="raised" padding="lg">
      <Column gap="md">
        <Column gap="3xs">
          <Heading level={2} size="md">{title}</Heading>
          {description && <Text tone="muted" size="sm">{description}</Text>}
        </Column>
        {children}
      </Column>
    </Surface>
  );
}

function Help({ text }: { text: string }) {
  return (
    <Tooltip content={text} placement="top">
      <IconButton aria-label="More information" icon={<Icon name="info" />} variant="ghost" size="sm" />
    </Tooltip>
  );
}

export default function SettingsScreen({ intent, clearIntent }: ScreenProps) {
  const q = useQuery('settings', getSettings);
  return (
    <Page size="lg">
      <Column gap="3xs">
        <Heading level={1} size="lg">Settings</Heading>
        <Text tone="muted">Your profile and preferences for the Orbit workspace.</Text>
      </Column>
      {q.error ? (
        <ErrorAlert error={q.error} onRetry={q.refetch} title="Could not load your settings" />
      ) : q.data ? (
        <Form initial={q.data} intent={intent} clearIntent={clearIntent} />
      ) : (
        <Column gap="md">
          <Surface variant="raised" padding="lg"><Skeleton shape="text" lines={4} /></Surface>
          <Surface variant="raised" padding="lg"><Skeleton shape="text" lines={4} /></Surface>
        </Column>
      )}
      <SimulateSection />
    </Page>
  );
}

function Form({ initial, intent, clearIntent }: { initial: Settings; intent: string | null; clearIntent: () => void }) {
  const [s, setS] = useState<Settings>(initial);
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => setS((x) => ({ ...x, [k]: v }));
  const [tfaOpen, setTfaOpen] = useState(false);

  useEffect(() => {
    if (intent === 'setup2fa') {
      setTfaOpen(true);
      clearIntent();
    }
  }, [intent, clearIntent]);

  const save = useMutation((v: Settings) => saveSettings(v), {
    onSuccess: () => toast({ title: 'Settings saved', tone: 'positive' }),
  });
  const emailInvalid = !/^\S+@\S+\.\S+$/.test(s.email);
  const dirty = JSON.stringify(s) !== JSON.stringify(initial);

  return (
    <Column gap="lg">
      <Section title="Profile" description="Shown to teammates on tasks, comments and the activity feed.">
        <TextField label="Full name" value={s.name} onChange={(v) => set('name', v)} isRequired />
        <TextField
          label="Email"
          type="email"
          value={s.email}
          onChange={(v) => set('email', v)}
          isInvalid={emailInvalid}
          errorMessage="Enter a valid email address."
          isRequired
        />
        <TextField label="Bio" isMultiline rows={3} maxLength={160} showCount value={s.bio} onChange={(v) => set('bio', v)} description="A sentence or two about what you work on." />
      </Section>

      <Section title="Preferences">
        <Row gap="xs" align="center">
          <Column gap="none" grow>
            <NumberField label="Sign out after inactivity" description="Minutes" value={s.timeout} onChange={(v) => set('timeout', v)} minValue={5} maxValue={120} step={5} />
          </Column>
          <Help text="You are signed out automatically after this many idle minutes. Allowed range is 5 to 120." />
        </Row>
        <RadioGroup
          label="Email digest"
          value={s.digest}
          onChange={(v) => set('digest', v as Settings['digest'])}
          options={[
            { value: 'daily', label: 'Daily', description: 'Every weekday at 8:00 AM' },
            { value: 'weekly', label: 'Weekly', description: 'Mondays at 8:00 AM' },
            { value: 'never', label: 'Never' },
          ]}
        />
        <Slider label="Focus time per week" minValue={0} maxValue={40} step={2} showTicks={false} showValue formatOptions={{ style: 'unit', unit: 'hour', unitDisplay: 'long' }} value={s.focusHours} onChange={(v) => set('focusHours', v as number)} />
        <Column gap="xs">
          <Row gap="xs"><Text variant="label" weight="bold">List density</Text><Help text="Controls row height in tables and lists. Saved with your profile." /></Row>
          <SegmentedControl
            aria-label="List density"
            selectedKey={s.density}
            onSelectionChange={(k) => set('density', k as Settings['density'])}
            items={[{ id: 'compact', label: 'Compact' }, { id: 'regular', label: 'Regular' }, { id: 'spacious', label: 'Spacious' }]}
          />
        </Column>
        <ColorPicker label="Accent preference" value={s.accent} onChange={(v) => set('accent', v)} swatches={['#6750a4', '#0a84ff', '#1b8a5a', '#d9480f', '#c2255c']} />
        <Text variant="caption" tone="muted">Display only. The accent is chosen by your workspace admin in this preview.</Text>
      </Section>

      <Section title="Notifications">
        <Switch isSelected={s.emailAlerts} onChange={(v) => set('emailAlerts', v)}>Email alerts for assigned tasks</Switch>
        <Separator />
        <Switch isSelected={s.pushAlerts} onChange={(v) => set('pushAlerts', v)}>Push notifications on mobile</Switch>
        <Separator />
        <Switch isSelected={s.weeklyDigest} onChange={(v) => set('weeklyDigest', v)}>Include project health in the weekly digest</Switch>
      </Section>

      <Section title="Security" description="Protect your account with a second step at sign-in.">
        <Row gap="sm" wrap>
          <Column gap="3xs" grow>
            <Row gap="xs">
              <Text weight="bold">Two-factor authentication</Text>
              <Badge tone={s.twoFactor ? 'positive' : 'warning'}>{s.twoFactor ? 'On' : 'Off'}</Badge>
            </Row>
            <Text tone="muted" size="sm">Use an authenticator app such as 1Password or Google Authenticator.</Text>
          </Column>
          <TwoFactor open={tfaOpen} setOpen={setTfaOpen} onVerified={() => set('twoFactor', true)} />
        </Row>
        <Checkbox isSelected={s.terms} onChange={(v) => set('terms', v)}>I agree to the Orbit data processing terms</Checkbox>
        <Row gap="xs">
          <Icon name="file" size={16} />
          <Link href="https://example.com/orbit/docs/settings" isExternal>Read the settings documentation</Link>
        </Row>
      </Section>

      {save.error && (
        <Alert tone="critical" title="Could not save your settings" action={{ label: 'Retry', onPress: () => save.mutate(s) }}>
          {save.error.message}
        </Alert>
      )}
      <Row gap="sm">
        <Button isPending={save.isPending} isDisabled={emailInvalid || !s.terms} onPress={() => save.mutate(s)}>
          {save.isPending ? 'Saving…' : 'Save changes'}
        </Button>
        <Button variant="ghost" isDisabled={!dirty || save.isPending} onPress={() => setS(initial)}>Discard</Button>
        {!s.terms && <Text size="sm" tone="warning">Accept the terms to save.</Text>}
      </Row>
    </Column>
  );
}

function TwoFactor({ open, setOpen, onVerified }: { open: boolean; setOpen: (o: boolean) => void; onVerified: () => void }) {
  const [code, setCode] = useState('');
  const [ok, setOk] = useState(false);
  const verify = useMutation((c: string) => verifyOtp(c), { onSuccess: () => { setOk(true); onVerified(); } });
  return (
    <Dialog
      trigger={<Button variant="outline" iconStart={<Icon name="success" />}>Set up</Button>}
      isOpen={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) { setCode(''); setOk(false); }
      }}
      title="Set up two-factor authentication"
      description="Scan the QR code in your authenticator app, then enter the 6-digit code it shows."
      size="md"
      primaryAction={{
        label: ok ? 'Done' : verify.isPending ? 'Verifying…' : 'Verify',
        onPress: (close) => {
          if (ok) return close();
          if (code.length < 6) return toast({ title: 'Enter all 6 digits', tone: 'warning' });
          verify.mutate(code);
        },
      }}
      secondaryAction={{ label: ok ? 'Close' : 'Cancel' }}
    >
      <Column gap="md">
        <OtpField label="Verification code" length={6} value={code} onChange={setCode} onComplete={(c) => verify.mutate(c)} isInvalid={!!verify.error} />
        <Text variant="caption" tone="muted">Tip for this demo: any code works except 000000.</Text>
        {verify.isPending && <Text size="sm" tone="muted">Checking code…</Text>}
        {verify.error && <Alert tone="critical" title="Code not accepted">{verify.error.message}</Alert>}
        {ok && <Alert tone="positive" title="Two-factor authentication is on">You will be asked for a code the next time you sign in.</Alert>}
      </Column>
    </Dialog>
  );
}

function SimulateSection() {
  const sim = useSim();
  return (
    <Section title="Developer: simulate network" description="Force every loading, error and success state in this app. Applies to all screens immediately.">
      <Row gap="xs"><Text variant="label" weight="bold">Network</Text><Help text="Normal: 0.4–1.5 s. Slow: about 3 s. Flaky: 30% of requests fail with a 503. Offline: every request fails." /></Row>
      <SegmentedControl
        aria-label="Simulate network conditions"
        selectedKey={sim}
        onSelectionChange={(k) => {
          setSim(k as SimMode);
          toast({ title: `Simulating: ${k}`, tone: k === 'normal' ? 'positive' : 'warning' });
        }}
        items={[{ id: 'normal', label: 'Normal' }, { id: 'slow', label: 'Slow (3s)' }, { id: 'flaky', label: 'Flaky (30% errors)' }, { id: 'offline', label: 'Offline' }]}
      />
    </Section>
  );
}
