'use client';
import { useState } from 'react';
import { Tree, Icon, Card, type Selection, type TreeNode } from '@shiftshape/core';
import { Section } from './Section';

const f = (id: string, label: string, children?: TreeNode[]): TreeNode => ({ id, label, icon: <Icon name={children ? 'folder' : 'file'} />, children });

const repo: TreeNode[] = [
  f('src', 'src', [
    f('components', 'components', [f('button', 'Button.tsx'), f('dialog', 'Dialog.tsx'), f('table', 'Table.tsx')]),
    f('hooks', 'hooks', [f('useAuth', 'useAuth.ts'), f('useDebounce', 'useDebounce.ts')]),
    f('app', 'App.tsx'),
    f('main', 'main.tsx'),
  ]),
  f('public', 'public', [f('favicon', 'favicon.svg'), f('robots', 'robots.txt')]),
  f('pkg', 'package.json'),
  f('readme', 'README.md'),
];

const org: TreeNode[] = [
  { id: 'ceo', label: 'Helen Park · CEO', icon: <Icon name="person" />, children: [
    { id: 'cto', label: 'Ravi Shah · CTO', icon: <Icon name="person" />, children: [
      { id: 'e1', label: 'Mia Torres · Eng Manager', icon: <Icon name="person" /> },
      { id: 'e2', label: 'Owen Brooks · Staff Engineer', icon: <Icon name="person" /> },
    ] },
    { id: 'cfo', label: 'Lucy Grant · CFO', icon: <Icon name="person" /> },
  ] },
];

export default function TreeDemo() {
  const [sel, setSel] = useState<Selection>(new Set(['dialog']));
  const [multi, setMulti] = useState<Selection>(new Set());
  const picked = sel === 'all' ? 'all' : [...sel].join(', ');
  return (
    <>
      <Section title="No selection" layout="grid">
        <Tree aria-label="Org chart" items={org} defaultExpandedKeys={['ceo', 'cto']} />
      </Section>
      <Section title="Single selection" layout="column">
        <div className="w-full max-w-xs">
          <Tree aria-label="Project files" items={repo} selectionMode="single" selectedKeys={sel} onSelectionChange={setSel} defaultExpandedKeys={['src', 'components']} />
        </div>
        <span className="opacity-70">Selected: {picked || 'none'}</span>
      </Section>
      <Section title="Multiple selection" layout="block">
        <div className="max-w-xs">
          <Tree aria-label="Files to commit" items={repo} selectionMode="multiple" selectedKeys={multi} onSelectionChange={setMulti} defaultExpandedKeys={['src']} />
        </div>
      </Section>
      <Section title="In context" note="Code editor explorer" layout="block">
        <div className="flex max-w-3xl gap-4">
          <div className="w-64 shrink-0">
            <Tree aria-label="Explorer" items={repo} selectionMode="single" selectedKeys={sel} onSelectionChange={setSel} defaultExpandedKeys={['src', 'components']} />
          </div>
          <div className="min-w-0 flex-1">
            <Card title={picked || 'No file open'} subtitle="TypeScript React · UTF-8">
              <pre className="font-mono text-xs opacity-80">{`export function ${picked.replace(/\W/g, '') || 'App'}() {\n  return null;\n}`}</pre>
            </Card>
          </div>
        </div>
      </Section>
    </>
  );
}
