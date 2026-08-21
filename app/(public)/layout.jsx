import { Archivo, Manrope, Noto_Sans_Devanagari } from 'next/font/google';
import PublicShell from '@/components/public/public-shell';
import './premium.css';

const display = Archivo({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-archivo',
  display: 'swap',
});

const sans = Manrope({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-manrope',
  display: 'swap',
});

const devanagari = Noto_Sans_Devanagari({
  subsets: ['devanagari'],
  weight: ['500', '600', '700'],
  variable: '--font-devanagari',
  display: 'swap',
});

const DESIGN_CONTRACT = `<!--
THESIS: A contemporary Nepali hospitality site structured by Dhaka loom rhythm, refusing the generic beige restaurant template.
OWN-WORLD: Deep forest, charcoal, mineral white and vermilion; modern grotesk type; precise woven seams; photographic food fields; compact rectangular controls.
STORY: Visitors meet the food first, understand the daure-chulo identity, browse signature dishes and move directly to the live menu, ordering, directions or contact.
FIRST VIEWPORT: A dominant thali image fills the larger left field. A charcoal information rail on the right carries the name, Nepali headline, short copy and two actions.
FORM: Hybrid editorial split, approved from Composition B with Composition A's chulo passage; seed 742d54f8.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, and DESIGN.md
-->`;

export default function PublicLayout({ children }) {
  return (
    <div
      className={`dsp-site ${display.variable} ${sans.variable} ${devanagari.variable}`}
      style={{
        ['--font-display']: 'var(--font-archivo), ui-sans-serif, system-ui, sans-serif',
        ['--font-nepali']: 'var(--font-devanagari), "Nirmala UI", sans-serif',
        fontFamily: 'var(--font-manrope), ui-sans-serif, system-ui, sans-serif',
      }}
    >
      <template dangerouslySetInnerHTML={{ __html: DESIGN_CONTRACT }} />
      <PublicShell>{children}</PublicShell>
    </div>
  );
}
