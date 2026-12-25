import type { CollectionData, SiteInfo, TextBlock, Translate } from 'ui-kit';
import { Breadcrumbs, Container, Icon, Image, RichText, sectionColours } from 'ui-kit';

// An artist's page, for a category that is an artist (its subcategory of "Artists", say, with the category template
// "artist"): the category's photo as the portrait, its name, how many works it holds, and its description: the part
// before the first heading as the introduction, each headed part after it (Statement, Exhibitions, CV) folded under its
// heading, the first one open. So the whole profile is written once, in the category, in the dashboard. An optional
// link (a commission page, the artist's site) under it.
export const schema = {
  label: 'Artist profile',
  fields: [
    { id: 'collection', type: 'collection', label: 'Artist', help: 'A category.', default: 'current' },
    { id: 'eyebrow', type: 'text', label: 'Eyebrow', help: 'Leave empty to use the parent category\'s name.' },
    { id: 'portrait', type: 'select', label: 'Portrait', help: 'Shows the category\'s photo.', options: ['show', 'hide'], default: 'show' },
    { id: 'show_count', type: 'select', label: 'Number of works', options: ['show', 'hide'], default: 'show' },
    { id: 'parts', type: 'select', label: 'Headed parts of the description', options: ['first_open', 'all_open', 'folded'], default: 'first_open' },
    { id: 'link_label', type: 'text', label: 'Link label' },
    { id: 'link_href', type: 'url', label: 'Link' },
    { id: 'tone', type: 'select', label: 'Background', options: ['page', 'muted'], default: 'page' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Props = {
  t: Translate; site?: SiteInfo; collection?: CollectionData | null; eyebrow?: string; portrait?: string; show_count?: string; parts?: string;
  link_label?: string; link_href?: string; tone?: string; background_colour?: string; text_colour?: string; accent_colour?: string;
};

// The description split at its headings: what comes before the first, then each heading with what follows it.
function partsOf(blocks: TextBlock[]): { lead: TextBlock[]; parts: { title: string; body: TextBlock[] }[] } {
  const lead: TextBlock[] = [];
  const parts: { title: string; body: TextBlock[] }[] = [];
  let into = lead;
  for (const b of blocks) {
    if (!b || typeof b.text !== 'string') continue;
    if (b.kind === 'h') {
      const part = { title: b.text, body: [] as TextBlock[] };
      parts.push(part);
      into = part.body;
    } else into.push(b);
  }
  return { lead, parts: parts.filter((x) => x.title) };
}

export default function ArtistProfile(p: Props) {
  const { t } = p;
  const c = p.collection && typeof p.collection === 'object' && typeof p.collection.name === 'string' ? p.collection : null;
  if (!c) return null;
  const { lead, parts } = partsOf(Array.isArray(c.description) ? c.description : []);
  const portrait = p.portrait !== 'hide' && c.image ? c.image : null;
  const count = p.show_count !== 'hide' && typeof c.count === 'number' ? t('gallery.count', { count: c.count }) || t('collection.count', { count: c.count }) : '';
  const eyebrow = p.eyebrow || c.parent?.name || '';
  const open = (i: number) => p.parts === 'all_open' || (p.parts !== 'folded' && i === 0);
  return (
    <section className={`ap${portrait ? '' : ' ap--text'}${p.tone === 'muted' ? ' ap--muted' : ''}`} style={{ ...sectionColours(p) }}>
      <Container>
        <div className="ap-grid">
          {portrait ? (
            <div className="ap-portrait">
              <Image image={portrait} alt={portrait.alt || c.name} sizes="(max-width: 899px) 100vw, 40vw" priority />
            </div>
          ) : null}
          <div className="ap-text">
            <div className="ap-trail">
              <Breadcrumbs items={[t('navigation.home') ? { name: t('navigation.home'), url: '/' } : null, c.parent, { name: c.name, url: c.url }]} label={t('navigation.breadcrumb')} />
            </div>
            {eyebrow ? <p className="ap-eyebrow">{eyebrow}</p> : null}
            <h1 className="ap-name">{c.name}</h1>
            {count ? <p className="ap-count">{count}</p> : null}
            {lead.length ? <div className="ap-lead"><RichText value={lead} /></div> : null}
            {parts.length ? (
              <div className="ap-parts">
                {parts.map((x, i) => (
                  <details key={i} className="uk-disclosure" open={open(i)}>
                    <summary>{x.title}<Icon name="chevron" size={16} /></summary>
                    <div className="ap-part"><RichText value={x.body} /></div>
                  </details>
                ))}
              </div>
            ) : null}
            {p.link_label && p.link_href ? <p className="ap-link"><a className="uk-button uk-button--secondary" href={p.link_href}>{p.link_label}</a></p> : null}
          </div>
        </div>
      </Container>
    </section>
  );
}

export const styles = `
& .ap { padding: var(--uk-space-7) 0 var(--uk-section-sm); }
& .ap--muted { background: var(--uk-color-muted-bg); }
& .ap-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr); gap: clamp(32px, 6vw, 96px); align-items: start; }
& .ap--text .ap-grid { grid-template-columns: minmax(0, 1fr); max-width: 46rem; }
& .ap-portrait { aspect-ratio: 4 / 5; overflow: hidden; background: var(--uk-color-tile); }
& .ap-portrait > .uk-image { width: 100%; height: 100%; object-fit: cover; }
& .ap-trail { margin-bottom: var(--uk-space-5); font-size: 13px; }
& .ap-eyebrow { margin: 0 0 var(--uk-space-2); font-size: 12px; font-weight: 600; letter-spacing: .16em; text-transform: uppercase; color: var(--uk-color-text-muted); }
& .ap-name { margin: 0; font-family: var(--uk-font-heading); font-size: var(--uk-heading-xl); font-weight: 400; line-height: 1.02; letter-spacing: -.02em; color: var(--uk-color-heading); }
& .ap-count { margin: var(--uk-space-3) 0 0; font-size: var(--uk-text-sm); color: var(--uk-color-text-muted); }
& .ap-lead { margin-top: var(--uk-space-6); font-size: var(--uk-text-lg); line-height: 1.55; color: var(--uk-color-ink); }
& .ap-lead .uk-text { font-size: inherit; }
& .ap-lead > :last-child, & .ap-part > :last-child { margin-bottom: 0; }
& .ap-parts { margin-top: var(--uk-space-6); border-top: 1px solid var(--uk-color-line); }
& .ap-part { font-size: var(--uk-text-md); }
& .ap-part ul, & .ap-part ol { margin: 0; padding-inline-start: 1.1em; }
& .ap-part li + li { margin-top: 4px; }
& .ap-link { margin: var(--uk-space-6) 0 0; }
@media (max-width: 899px) {
  & .ap { padding-top: var(--uk-space-5); }
  & .ap-grid { grid-template-columns: minmax(0, 1fr); }
  & .ap-portrait { aspect-ratio: 1 / 1; max-height: 70vh; }
  & .ap-name { font-size: var(--uk-heading-lg); }
}
`;
