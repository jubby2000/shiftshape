import './globals.css';
import '@shapeshift/theme-material/styles.css';
import '@shapeshift/theme-glass/styles.css';
import '@shapeshift/theme-brutal/styles.css';
import '@shapeshift/theme-geist/styles.css';
import '@shapeshift/theme-fluent/styles.css';
import '@shapeshift/theme-carbon/styles.css';
import '@shapeshift/theme-polaris/styles.css';
import '@shapeshift/theme-linear/styles.css';
import { Shell } from '../shell/Shell';

export const metadata = { title: 'Shapeshift catalog' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Shell />
        {children}
      </body>
    </html>
  );
}
