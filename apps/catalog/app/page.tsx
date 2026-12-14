'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

// The catalog opens on Button. redirect() does not work in the static export (GitHub Pages):
// the page stays blank. So the router replaces the URL on the client (it adds the base path),
// with a relative meta refresh and a link as fallbacks.
export default function Home() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/Button');
  }, [router]);
  return (
    <>
      <meta httpEquiv="refresh" content="0;url=./Button" />
      <p style={{ padding: 24, fontFamily: 'system-ui, sans-serif' }}>
        <a href="./Button">Open the catalog</a>
      </p>
    </>
  );
}
