import type { CollectionData, Translate } from 'ui-kit';
import { Container, Eyebrow, Heading, Icon, Image, sectionColours } from 'ui-kit';

// The artists, each one a category: the subcategories of the category the merchant picks ("Artists" by default), in
// the store's order, with each one's photo as the portrait and a link to the artist's page. Two layouts: portraits in a
// grid, or an index of names set large (on a wide screen each name shows its portrait as it is pointed at or focused).
// Nothing when that category has no subcategories.
export const schema = {
  label: 'Artist index',
  fields: [
    { id: 'eyebrow', type: 'text', label: 'Eyebrow' },
    { id: 'heading', type: 'text', label: 'Heading', default: 'Artists' },
    { id: 'text', type: 'textarea', label: 'Text' },
    { id: 'collection', type: 'collection', label: 'Category whose subcategories are the artists', default: 'artists' },
    { id: 'layout', type: 'select', label: 'Layout', options: ['portraits', 'index'], default: 'portraits' },
    { id: 'columns', type: 'select', label: 'Portraits across on wide screens', options: ['3', '4', '5'], default: '4' },
    { id: 'shape', type: 'select', label: 'Portrait shape', options: ['portrait', 'square', 'round'], default: 'portrait' },
    { id: 'link_label', type: 'text', label: 'Link label' },
    { id: 'link_href', type: 'url', label: 'Link' },
    { id: 'tone', type: 'select', label: 'Background', options: ['page', 'muted'], default: 'page' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Props = {
  t: Translate; eyebrow?: string; heading?: string; text?: string; collection?: CollectionData | null; layout?: string; columns?: string; shape?: string;
  link_label?: string; link_href?: string; tone?: string; background_colour?: string; text_colour?: string; accent_colour?: string;
};

export default function ArtistIndex(p: Props) {
  const c = p.collection && typeof p.collection === 'object' ? p.collection : null;
  const artists = (c?.children ?? []).filter((x) => x && x.url && x.name);
  if (!artists.length) return null;
  const index = p.layout === 'index';
  const cols = Math.min(5, Math.max(3, Number.parseInt(p.columns ?? '4', 10) || 4));
  const level = p.heading ? 3 : 2;
  const paragraphs = String(p.text ?? '').split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);
  const shape = p.shape === 'square' || p.shape === 'round' ? p.shape : 'portrait';
  return (
    <section className={`ai ai--${index ? 'index' : 'grid'} ai--${shape}${p.tone === 'muted' ? ' ai--muted' : ''}`} style={{ '--ai-cols': String(cols), '--ai-cols-md': String(Math.min(cols, 3)), ...sectionColours(p) }}>
      <Container>
        {p.eyebrow || p.heading || paragraphs.length || p.link_label ? (
          <div className="ai-head">
            <div>
              {p.eyebrow ? <Eyebrow>{p.eyebrow}</Eyebrow> : null}
              {p.heading ? <Heading size="lg">{p.heading}</Heading> : null}
              {paragraphs.map((x, i) => <p key={i} className="ai-text">{x}</p>)}
            </div>
            {p.link_label && p.link_href ? <a className="uk-link" href={p.link_href}>{p.link_label}</a> : null}
          </div>
        ) : null}
        <ul className="ai-list">
          {artists.map((a, i) => (
            <li key={a.slug} className="ai-item">
              <a className="ai-link" href={a.url}>
                <span className="ai-photo" aria-hidden="true">
                  {a.image ? <Image image={a.image} alt="" sizes={index ? '240px' : `(max-width: 699px) 50vw, ${Math.round(100 / cols)}vw`} /> : <Icon name="user" size={32} />}
                </span>
                {index ? <span className="ai-num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span> : null}
                {level === 3 ? <h3 className="ai-name">{a.name}</h3> : <h2 className="ai-name">{a.name}</h2>}
                {index ? <span className="ai-arrow" aria-hidden="true"><Icon name="arrow" size={22} /></span> : null}
              </a>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

export const styles = `
& .ai { padding: var(--uk-section-md) 0; }
& .ai--muted { background: var(--uk-color-muted-bg); }
& .ai-head { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: var(--uk-space-3) var(--uk-space-6); margin-bottom: var(--uk-space-7); }
& .ai-head .uk-heading { margin: 0; }
& .ai-text { max-width: 36rem; margin: var(--uk-space-3) 0 0; color: var(--uk-color-text-muted); }
& .ai-list { margin: 0; padding: 0; list-style: none; }
& .ai-link { color: inherit; text-decoration: none; }
& .ai-photo { display: grid; place-items: center; overflow: hidden; background: var(--uk-color-tile); color: var(--uk-color-text-subtle); }
& .ai-photo > .uk-image { width: 100%; height: 100%; object-fit: cover; }
& .ai-name { margin: 0; font-family: var(--uk-font-heading); font-weight: 400; color: var(--uk-color-heading); }
& .ai--grid .ai-list { display: grid; grid-template-columns: repeat(var(--ai-cols), minmax(0, 1fr)); gap: var(--uk-space-7) clamp(16px, 2.4vw, 36px); }
& .ai--grid .ai-link { display: grid; gap: var(--uk-space-3); }
& .ai--grid .ai-photo { aspect-ratio: 4 / 5; }
& .ai--square .ai-photo { aspect-ratio: 1 / 1; }
& .ai--round .ai-photo { aspect-ratio: 1 / 1; border-radius: 50%; }
& .ai--grid .ai-name { font-size: var(--uk-heading-sm); line-height: 1.2; }
& .ai--grid .ai-link:hover .ai-name, & .ai--grid .ai-link:focus-visible .ai-name { text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 4px; }
& .ai--index .ai-list { border-top: 1px solid var(--uk-color-line); }
& .ai--index .ai-item { position: relative; border-bottom: 1px solid var(--uk-color-line); }
& .ai--index .ai-link { display: grid; grid-template-columns: 3.5rem minmax(0, 1fr) auto; align-items: center; gap: var(--uk-space-4); padding: var(--uk-space-4) 0; }
& .ai--index .ai-photo { position: absolute; z-index: 2; top: 50%; inset-inline-end: 12%; width: 180px; aspect-ratio: 4 / 5; opacity: 0; pointer-events: none; transform: translateY(-50%); }
& .ai--index.ai--square .ai-photo, & .ai--index.ai--round .ai-photo { aspect-ratio: 1 / 1; }
& .ai-num { font-size: var(--uk-text-sm); color: var(--uk-color-text-muted); font-variant-numeric: tabular-nums; }
& .ai--index .ai-name { font-size: clamp(28px, 4.4vw, 56px); line-height: 1.08; letter-spacing: -.015em; }
& .ai-arrow { color: var(--uk-color-text-muted); }
& .ai--index .ai-link:hover .ai-photo, & .ai--index .ai-link:focus-visible .ai-photo { opacity: 1; }
& .ai--index .ai-link:hover .ai-name, & .ai--index .ai-link:focus-visible .ai-name { font-style: italic; }
& .ai--index .ai-link:hover .ai-arrow, & .ai--index .ai-link:focus-visible .ai-arrow { color: var(--uk-color-ink); }
@media (prefers-reduced-motion: no-preference) {
  & .ai-photo > .uk-image { transition: transform .6s cubic-bezier(.2, .7, .2, 1); }
  & .ai--grid .ai-link:hover .ai-photo > .uk-image { transform: scale(1.03); }
  & .ai--index .ai-photo { transition: opacity .25s ease; }
  & .ai-arrow { transition: transform .25s ease, color .25s ease; }
  & .ai--index .ai-link:hover .ai-arrow { transform: translateX(calc(4px * var(--uk-dir, 1))); }
}
@media (max-width: 1099px) {
  & .ai--grid .ai-list { grid-template-columns: repeat(var(--ai-cols-md), minmax(0, 1fr)); }
}
@media (max-width: 699px) {
  & .ai { padding: var(--uk-section-sm) 0; }
  & .ai--grid .ai-list { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--uk-space-6) var(--uk-space-4); }
  & .ai--index .ai-photo { display: none; }
  & .ai--index .ai-link { grid-template-columns: 2.5rem minmax(0, 1fr) auto; }
}
`;
