import type { ImageData, PageData, Translate } from 'ui-kit';
import { Container, Eyebrow, Image, sectionColours } from 'ui-kit';

// A note from the artist or the studio, taken from a content page ("about" by default): its title and its opening
// paragraphs, the first photo in it (or the merchant's own photo), an optional signature and a link to the whole page.
// The merchant may write a heading or text here instead. Nothing without words from either.
export const schema = {
  label: 'Studio note',
  fields: [
    { id: 'page', type: 'content_page', label: 'Story from a content page', help: 'Uses its title and opening.', default: 'about' },
    { id: 'image', type: 'image', label: 'Portrait or studio photo', help: 'Leave empty to use the page\'s first photo.' },
    { id: 'eyebrow', type: 'text', label: 'Eyebrow', default: 'The studio' },
    { id: 'heading', type: 'text', label: 'Heading', help: 'Leave empty to use the page\'s title.' },
    { id: 'text', type: 'textarea', label: 'Text', help: 'Leave empty to use the page\'s opening paragraphs.' },
    { id: 'signature', type: 'text', label: 'Signature', help: 'For example, the artist\'s name.' },
    { id: 'link_label', type: 'text', label: 'Link to the page', default: 'About the studio' },
    { id: 'layout', type: 'select', label: 'Photo side', options: ['left', 'right'], default: 'left' },
    { id: 'tone', type: 'select', label: 'Background', options: ['page', 'muted'], default: 'page' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Props = {
  t: Translate; page?: PageData | null; image?: { url: string; alt?: string; width?: number; height?: number } | null;
  eyebrow?: string; heading?: string; text?: string; signature?: string; link_label?: string; layout?: string; tone?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};

export default function StudioNote(p: Props) {
  const page = p.page && typeof p.page === 'object' && typeof p.page.title === 'string' ? p.page : null;
  const blocks = Array.isArray(page?.content) ? page.content : [];
  const opening: string[] = [];
  for (const b of blocks) {
    if (!b || b.kind === 'h') { if (opening.length) break; continue; }
    if (b.kind === 'p' && b.text.trim()) opening.push(b.text.trim());
    if (opening.length >= 2) break;
  }
  const own = String(p.text ?? '').split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);
  const paragraphs = own.length ? own : opening;
  const heading = p.heading || page?.title || '';
  if (!heading && !paragraphs.length) return null;
  const first = blocks.find((b) => b && b.kind === 'img' && b.image)?.image ?? null;
  const photo: ImageData | null = p.image && typeof p.image === 'object' && p.image.url
    ? { url: p.image.url, alt: p.image.alt ?? '', width: p.image.width, height: p.image.height } : first;
  const link = page && page.url && !page.id.startsWith('new:') && p.link_label ? page : null;
  return (
    <section className={`sn${photo ? ' sn--photo' : ''}${p.layout === 'right' ? ' sn--right' : ''}${p.tone === 'muted' ? ' sn--muted' : ''}`} style={{ ...sectionColours(p) }}>
      <Container>
        <div className="sn-grid">
          {photo ? <div className="sn-photo"><Image image={photo} sizes="(max-width: 899px) 100vw, 40vw" /></div> : null}
          <div className="sn-text">
            {p.eyebrow ? <Eyebrow>{p.eyebrow}</Eyebrow> : null}
            {heading ? <h2 className="sn-heading">{heading}</h2> : null}
            {paragraphs.map((x, i) => <p key={i} className={i ? 'sn-para' : 'sn-para sn-para--lead'}>{x}</p>)}
            {p.signature ? <p className="sn-signature">{p.signature}</p> : null}
            {link ? <a className="uk-link" href={link.url}>{p.link_label}<span className="uk-visually-hidden">{`: ${link.title}`}</span></a> : null}
          </div>
        </div>
      </Container>
    </section>
  );
}

export const styles = `
& .sn { padding: var(--uk-section-md) 0; }
& .sn--muted { background: var(--uk-color-muted-bg); }
& .sn-grid { display: grid; grid-template-columns: minmax(0, 1fr); max-width: 44rem; }
& .sn--photo .sn-grid { grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr); gap: clamp(32px, 6vw, 104px); align-items: center; max-width: none; }
& .sn--right .sn-photo { order: 2; }
& .sn-photo { aspect-ratio: 4 / 5; overflow: hidden; background: var(--uk-color-tile); }
& .sn-photo > .uk-image { width: 100%; height: 100%; object-fit: cover; }
& .sn-heading { margin: 0 0 var(--uk-space-5); font-family: var(--uk-font-heading); font-size: var(--uk-heading-lg); font-weight: 400; line-height: 1.1; letter-spacing: -.012em; color: var(--uk-color-heading); text-wrap: balance; }
& .sn-para { max-width: 36rem; margin: 0 0 var(--uk-space-4); color: var(--uk-color-text-muted); }
& .sn-para--lead { font-family: var(--uk-font-heading); font-size: var(--uk-text-xl); line-height: 1.45; color: var(--uk-color-ink); }
& .sn-signature { margin: var(--uk-space-2) 0 var(--uk-space-5); font-family: var(--uk-font-heading); font-size: var(--uk-heading-sm); font-style: italic; color: var(--uk-color-heading); }
@media (max-width: 899px) {
  & .sn { padding: var(--uk-section-sm) 0; }
  & .sn--photo .sn-grid { grid-template-columns: minmax(0, 1fr); }
  & .sn--right .sn-photo { order: 0; }
  & .sn-photo { aspect-ratio: 1 / 1; }
}
`;
