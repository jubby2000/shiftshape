// Stand-in for next/link when the doc pages are rendered to text at build time.
import { createElement } from 'react';
export default function Link({ href, children, ...rest }) {
  return createElement('a', { href: typeof href === 'string' ? href : '#', ...rest }, children);
}
