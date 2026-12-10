'use client';
import { useState } from 'react';
import { Switch, List } from '@shiftshape/core';
import { Section } from './Section';

export default function SwitchDemo() {
  const [wifi, setWifi] = useState(true);
  const [bt, setBt] = useState(false);
  const [airplane, setAirplane] = useState(false);
  return (
    <>
      <Section title="States">
        <Switch>Off</Switch>
        <Switch defaultSelected>On</Switch>
        <Switch isDisabled>Disabled off</Switch>
        <Switch isDisabled defaultSelected>
          Disabled on
        </Switch>
      </Section>
      <Section title="No label" note="Use inside a labeled row">
        <Switch />
        <Switch defaultSelected />
      </Section>
      <Section title="Controlled">
        <Switch isSelected={airplane} onChange={setAirplane}>
          Airplane mode
        </Switch>
        <span className="opacity-70">{airplane ? 'Radios off' : 'Radios on'}</span>
      </Section>
      <Section title="In context" note="Settings list with trailing switches" layout="block">
        <div className="max-w-md">
          <List
            aria-label="Connectivity"
            variant="inset"
            header="Connectivity"
            footer="Bluetooth is needed for AirPods and Apple Watch."
            items={[
              { id: 'wifi', title: 'Wi-Fi', subtitle: wifi ? 'Home-5G' : 'Off', trailing: <Switch isSelected={wifi} onChange={setWifi} /> },
              { id: 'bt', title: 'Bluetooth', trailing: <Switch isSelected={bt} onChange={setBt} /> },
              { id: 'air', title: 'Airplane mode', trailing: <Switch isSelected={airplane} onChange={setAirplane} /> },
              { id: 'hotspot', title: 'Personal hotspot', isDisabled: true, trailing: <Switch isDisabled /> },
            ]}
          />
        </div>
      </Section>
    </>
  );
}
