import { Cormorant_Garamond, Manrope } from 'next/font/google';
import PublicShell from '@/components/public/public-shell';
import './premium.css';

/* Cormorant Garamond carries the editorial display voice; Manrope stays as the
   body face the public site already used. Two families, no font circus. */
const display = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
});

const sans = Manrope({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-manrope',
  display: 'swap',
});

export default function PublicLayout({ children }) {
  return (
    <div
      className={`dsp-site ${display.variable} ${sans.variable}`}
      style={{
        // Bind loaded fonts to the tokens the theme uses.
        ['--font-display']: 'var(--font-cormorant), Georgia, serif',
        fontFamily: 'var(--font-manrope), ui-sans-serif, system-ui, sans-serif',
      }}
    >
      <PublicShell>{children}</PublicShell>
    </div>
  );
}
