import { notFound } from 'next/navigation';
import { componentGroups, type ComponentName } from '@shapeshift/core';
import { Shell } from '../../shell/Shell';

const all = Object.values(componentGroups).flat();

export function generateStaticParams() {
  return all.map((component) => ({ component }));
}

export default async function Page({ params }: { params: Promise<{ component: string }> }) {
  const { component } = await params;
  if (!all.includes(component as ComponentName)) notFound();
  return <Shell component={component as ComponentName} />;
}
