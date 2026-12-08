import { notFound } from 'next/navigation';
import { catalogNames } from '../../shell/registry';

export function generateStaticParams() {
  return catalogNames.map((component) => ({ component }));
}

/** The shell in the root layout renders the demo; this page only validates the route. */
export default async function Page({ params }: { params: Promise<{ component: string }> }) {
  const { component } = await params;
  if (!catalogNames.includes(component)) notFound();
  return null;
}
