import type { ReactElement } from 'react';
import type { Translate } from 'ui-kit';
import { Container, Eyebrow, Heading, ShoppableImage, sectionColours } from 'ui-kit';

// An installation view: the merchant's photo of works in a room (a show, a home, the studio wall) with a pin on each
// work, the core product pins (a "hotspot" block each: the work and where it hangs). A pin opens a small card with the
// work's photo, name, price and an add or choose button, without scripts. Nothing without a photo.
export const schema = {
  label: 'Installation view',
  fields: [
    { id: 'eyebrow', type: 'text', label: 'Eyebrow' },
    { id: 'heading', type: 'text', label: 'Heading' },
    { id: 'text', type: 'textarea', label: 'Text' },
    { id: 'image', type: 'image', label: 'Photo of the works in a room' },
    { id: 'layout', type: 'select', label: 'Layout', options: ['wide', 'beside'], default: 'wide' },
    { id: 'link_label', type: 'text', label: 'Link label' },
    { id: 'link_href', type: 'url', label: 'Link' },
    { id: 'tone', type: 'select', label: 'Background', options: ['page', 'muted'], default: 'page' },
    { id: 'background_colour', type: 'color', label: 'Background colour' },
    { id: 'text_colour', type: 'color', label: 'Text colour' },
    { id: 'accent_colour', type: 'color', label: 'Accent colour' },
  ],
  blocks: { types: ['hotspot'], max: 8 },
} as const;

type Props = {
  t: Translate; blocks: ReactElement[];
  eyebrow?: string; heading?: string; text?: string; image?: { url: string; alt?: string; width?: number; height?: number } | null; layout?: string;
  link_label?: string; link_href?: string; tone?: string; background_colour?: string; text_colour?: string; accent_colour?: string;
};

export default function InstallationView(p: Props) {
  const photo = p.image && typeof p.image === 'object' && p.image.url ? { url: p.image.url, alt: p.image.alt ?? '', width: p.image.width, height: p.image.height } : null;
  if (!photo) return null;
  const paragraphs = String(p.text ?? '').split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);
  const beside = p.layout === 'beside';
  const ratio = photo.width && photo.height ? photo.width / photo.height : 1.5;
  const head = p.eyebrow || p.heading || paragraphs.length || p.link_label ? (
    <div className="iv-text">
      {p.eyebrow ? <Eyebrow>{p.eyebrow}</Eyebrow> : null}
      {p.heading ? <Heading size="lg">{p.heading}</Heading> : null}
      {paragraphs.map((x, i) => <p key={i} className="iv-para">{x}</p>)}
      {p.link_label && p.link_href ? <a className="uk-link" href={p.link_href}>{p.link_label}</a> : null}
    </div>
  ) : null;
  return (
    <section className={`iv${beside ? ' iv--beside' : ''}${p.tone === 'muted' ? ' iv--muted' : ''}`} style={{ '--iv-ar': ratio.toFixed(4), ...sectionColours(p) }}>
      <Container>
        <div className="iv-grid">
          {head}
          <div className="iv-photo">
            <ShoppableImage image={photo} sizes={beside ? '(max-width: 899px) 100vw, 62vw' : '100vw'}>{p.blocks}</ShoppableImage>
          </div>
        </div>
      </Container>
    </section>
  );
}

export const styles = `
& .iv { padding: var(--uk-section-md) 0; }
& .iv--muted { background: var(--uk-color-muted-bg); }
& .iv-grid { display: grid; gap: var(--uk-space-6); }
& .iv--beside .iv-grid { grid-template-columns: minmax(0, 1fr) minmax(0, 2fr); gap: clamp(28px, 5vw, 80px); align-items: center; }
& .iv-text { max-width: 40rem; }
& .iv-text .uk-heading { margin-bottom: var(--uk-space-3); }
& .iv-para { margin: 0 0 var(--uk-space-4); color: var(--uk-color-text-muted); }
& .iv-photo .uk-shoppable-media { aspect-ratio: var(--iv-ar); border-radius: 0; }
& .iv-photo .uk-shoppable > [data-block] { position: absolute; inset: 0; pointer-events: none; }
& .iv-photo .uk-hotspot { pointer-events: auto; }
& .iv-photo .uk-hotspot-pin, & .iv-photo .uk-hotspot-pin::before { border-radius: 50%; }
& .iv-photo .uk-hotspot[open] > .uk-hotspot-pin::before { border-radius: 1px; }
@media (max-width: 899px) {
  & .iv { padding: var(--uk-section-sm) 0; }
  & .iv--beside .iv-grid { grid-template-columns: minmax(0, 1fr); }
  & .iv-photo { margin: 0 calc(-1 * var(--uk-gutter)); }
}
`;
