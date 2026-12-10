'use client';
/**
 * Context-aware layout scenarios (docs/LAYOUT-CONTEXT.md).
 * Nothing on this page passes gap, padding or size: everything comes from the
 * layout rules, so each block shows what a plain composition looks like.
 */
import {
  Avatar,
  Badge,
  Box,
  Button,
  Card,
  Checkbox,
  Column,
  Dialog,
  Grid,
  Heading,
  Icon,
  IconButton,
  Row,
  Select,
  Spacer,
  Surface,
  Switch,
  Text,
  TextField,
  Toolbar,
  ToggleButton,
} from '@shiftshape/core';
import { Section } from './Section';

const plans = [
  { id: 'starter', label: 'Starter' },
  { id: 'team', label: 'Team' },
  { id: 'business', label: 'Business' },
];

export default function LayoutRulesDemo() {
  return (
    <>
      <Section title="1 · Page sections" note="Outer Column: section gap. Heading + Text grouped tight. Cards get surface rules." layout="block">
        <Column>
          <Column>
            <Text variant="label" tone="accent">Billing</Text>
            <Heading level={2}>Your plan</Heading>
            <Text tone="muted">You are on Team, billed yearly. Next invoice on Jan 3, 2027.</Text>
          </Column>
          <Grid minColumnWidth="sm">
            <Card title="Seats" subtitle="18 of 20 used">
              <Text>Two seats left on your plan.</Text>
            </Card>
            <Card title="Storage" subtitle="72.4 of 100 GB">
              <Text>Archive old projects to free space.</Text>
            </Card>
            <Card title="API calls" subtitle="6.1M of 10M">
              <Text>Resets on the 1st of each month.</Text>
            </Card>
          </Grid>
        </Column>
      </Section>

      <Section title="2 · Settings card" note="Surface padding by depth. Heading one step smaller inside a surface. Action row ends the card." layout="block">
        <Box className="max-w-md">
          <Surface variant="raised">
            <Column>
              <Heading level={2}>Notifications</Heading>
              <Text tone="muted">Choose what reaches your inbox.</Text>
              <Column>
                <Row><Text>Weekly digest</Text><Spacer /><Switch defaultSelected aria-label="Weekly digest" /></Row>
                <Row><Text>Mentions</Text><Spacer /><Switch defaultSelected aria-label="Mentions" /></Row>
                <Row><Text>Product updates</Text><Spacer /><Switch aria-label="Product updates" /></Row>
              </Column>
              <Row>
                <Button variant="ghost">Reset</Button>
                <Button>Save</Button>
              </Row>
            </Column>
          </Surface>
        </Box>
      </Section>

      <Section title="3 · Form card" note="Two or more fields: the theme's form gap. Actions at the end." layout="block">
        <Box className="max-w-md">
          <Surface variant="raised">
            <Column>
              <Heading level={2}>Invite a teammate</Heading>
              <Text tone="muted">They’ll get an email with a link to join Orbit.</Text>
              <Column>
                <TextField label="Name" placeholder="Ines Duarte" />
                <TextField label="Email" type="email" placeholder="ines@northwind.co" />
                <Select label="Role" items={[{ id: 'member', label: 'Member' }, { id: 'admin', label: 'Admin' }]} defaultSelectedKey="member" />
                <Checkbox defaultSelected>Send a welcome message</Checkbox>
              </Column>
              <Row>
                <Button variant="ghost">Cancel</Button>
                <Button>Send invite</Button>
              </Row>
            </Column>
          </Surface>
        </Box>
      </Section>

      <Section title="4 · Nested surfaces" note="Inner surface gets less padding (and concentric corners where the theme supports it)." layout="block">
        <Box className="max-w-lg">
          <Surface variant="raised">
            <Column>
              <Row>
                <Avatar name="Priya Raman" />
                <Column>
                  <Heading level={3}>Priya Raman</Heading>
                  <Text variant="caption" tone="muted">Product lead · Lisbon</Text>
                </Column>
                <Spacer />
                <Badge tone="positive">Online</Badge>
              </Row>
              <Surface variant="sunken">
                <Column>
                  <Heading level={4}>Current focus</Heading>
                  <Text>Q1 roadmap review and the iPad layout decision.</Text>
                </Column>
              </Surface>
              <Row>
                <Button variant="outline" iconStart={<Icon name="mail" />}>Message</Button>
              </Row>
            </Column>
          </Surface>
        </Box>
      </Section>

      <Section title="5 · Narrow card" note="Under 360px the action row stacks full width, primary on top." layout="block">
        <Box className="w-80">
          <Surface variant="raised">
            <Column>
              <Heading level={2}>Delete project?</Heading>
              <Text tone="muted">Comet Billing and its 128 files will be removed for everyone.</Text>
              <Row>
                <Button variant="ghost">Cancel</Button>
                <Button tone="critical">Delete project</Button>
              </Row>
            </Column>
          </Surface>
        </Box>
      </Section>

      <Section title="6 · Toolbar" note="Buttons inside a Toolbar default to the small size and tight gaps." layout="block">
        <Toolbar aria-label="Formatting">
          <ToggleButton icon={<Icon name="bold" />}>Bold</ToggleButton>
          <ToggleButton icon={<Icon name="italic" />}>Italic</ToggleButton>
          <IconButton aria-label="Copy" icon={<Icon name="copy" />} />
          <Button variant="secondary" iconStart={<Icon name="share" />}>Share</Button>
        </Toolbar>
      </Section>

      <Section title="7 · Dialog body" note="Dialog content is a surface: same form and heading rules apply." layout="block">
        <Dialog
          trigger={<Button>Open “Change plan”</Button>}
          title="Change plan"
          primaryAction={{ label: 'Confirm' }}
          secondaryAction={{ label: 'Cancel', onPress: (close) => close() }}
        >
          <Column>
            <Select label="Plan" items={plans} defaultSelectedKey="team" />
            <TextField label="Seats" defaultValue="20" />
            <Text variant="caption" tone="muted">Changes apply on your next invoice.</Text>
          </Column>
        </Dialog>
      </Section>

      <Section title="8 · Page header row" note="A Row with a heading, a Spacer and buttons: buttons keep their regular size." layout="block">
        <Row>
          <Heading level={2}>Projects</Heading>
          <Badge>14</Badge>
          <Spacer />
          <IconButton aria-label="Filter" icon={<Icon name="filter" />} variant="ghost" />
          <Button iconStart={<Icon name="add" />}>New project</Button>
        </Row>
      </Section>
    </>
  );
}
