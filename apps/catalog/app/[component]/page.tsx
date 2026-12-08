import { notFound } from 'next/navigation';
import { componentGroups, type ComponentName } from '@shapeshift/core';

const all = Object.values(componentGroups).flat();

export function generateStaticParams() {
  return all.map((component) => ({ component }));
}

/** The shell in the root layout renders the demo; this page only validates the route. */
export default async function Page({ params }: { params: Promise<{ component: string }> }) {
  const { component } = await params;
  if (!all.includes(component as ComponentName)) notFound();
  return null;
}
