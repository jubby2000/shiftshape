import './globals.css';
import '@shiftshape/theme-material/styles.css';
import '@shiftshape/theme-glass/styles.css';
import '@shiftshape/theme-brutal/styles.css';
import '@shiftshape/theme-geist/styles.css';
import '@shiftshape/theme-fluent/styles.css';
import '@shiftshape/theme-carbon/styles.css';
import '@shiftshape/theme-polaris/styles.css';
import '@shiftshape/theme-linear/styles.css';
import { Shell } from '../shell/Shell';

export const metadata = { title: 'Shiftshape catalog' };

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
