'use client';
import { useState } from 'react';
import { TabBar, Icon, NavBar, List, type Key } from '@shiftshape/core';
import { Section } from './Section';

const items = [
  { id: 'home', label: 'Home', icon: <Icon name="home" /> },
  { id: 'search', label: 'Search', icon: <Icon name="search" /> },
  { id: 'inbox', label: 'Inbox', icon: <Icon name="mail" />, badge: 3 },
  { id: 'alerts', label: 'Alerts', icon: <Icon name="bell" />, badge: true },
  { id: 'profile', label: 'Profile', icon: <Icon name="person" /> },
];

const screens: Record<string, { title: string; rows: string[] }> = {
  home: { title: 'Home', rows: ['Morning run · 5.2 km', 'Lunch with Priya', 'Pick up dry cleaning'] },
  search: { title: 'Search', rows: ['Recent: “ramen near me”', 'Recent: “flights to Denver”'] },
  inbox: { title: 'Inbox', rows: ['Grace Liu: Are we still on for Friday?', 'Airbnb: Your stay is confirmed', 'Mom: Call me back'] },
  alerts: { title: 'Alerts', rows: ['Your package was delivered'] },
  profile: { title: 'Profile', rows: ['Account', 'Privacy', 'Sign out'] },
};

export default function TabBarDemo() {
  const [tab, setTab] = useState<Key>('inbox');
  const screen = screens[String(tab)];
  return (
    <>
      <Section title="Five items with badges" layout="block">
        <div className="max-w-md">
          <TabBar aria-label="Main" items={items} defaultSelectedKey="home" />
        </div>
      </Section>
      <Section title="Selected icon" note="selectedIcon swaps the glyph when active" layout="block">
        <div className="max-w-md">
          <TabBar
            aria-label="Library"
            defaultSelectedKey="fav"
            items={[
              { id: 'all', label: 'All', icon: <Icon name="folder" /> },
              { id: 'fav', label: 'Favorites', icon: <Icon name="star" />, selectedIcon: <Icon name="heart" /> },
              { id: 'shared', label: 'Shared', icon: <Icon name="share" /> },
            ]}
          />
        </div>
      </Section>
      <Section title="In context" note="Phone-sized app screen" layout="block">
        <div className="flex h-[560px] max-w-[390px] flex-col">
          <NavBar title={screen.title} size="large" />
          <div className="flex-1 overflow-auto">
            <List aria-label={screen.title} items={screen.rows.map((r) => ({ id: r, title: r, hasChevron: true }))} />
          </div>
          <TabBar aria-label="App" items={items} selectedKey={tab} onSelectionChange={setTab} />
        </div>
      </Section>
    </>
  );
}
