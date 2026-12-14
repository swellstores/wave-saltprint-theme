import type { CollectionData, SiteInfo, Translate } from 'ui-kit';
import { Breadcrumbs, Container, Image, RichText, sectionColours } from 'ui-kit';

// A collection opens like an exhibition's wall text: the trail, its name, how many works it holds, its description at
// a reading measure (the first paragraph a little larger) and its subcategories as links, so the works start high on
// the page. Optionally the category's own photo beside the text. Everything is the store's category.
export const schema = {
  label: 'Collection intro',
  fields: [
    { id: 'collection', type: 'collection', label: 'Collection', default: 'current' },
    { id: 'show_count', type: 'select', label: 'Number of works', options: ['show', 'hide'], default: 'show' },
    { id: 'show_children', type: 'select', label: 'Subcategories', options: ['show', 'hide'], default: 'show' },
    { id: 'image', type: 'select', label: 'The category\'s photo', options: ['hide', 'beside'], default: 'hide' },
    { id: 'heading', type: 'text', label: 'Heading', help: 'Shown when there is no collection.' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Props = {
  t: Translate; site?: SiteInfo; collection?: CollectionData | null; show_count?: string; show_children?: string; image?: string; heading?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};

export default function CollectionIntro(p: Props) {
  const { t } = p;
  const c = p.collection && typeof p.collection === 'object' && typeof p.collection.name === 'string' ? p.collection : null;
  const name = c?.name || p.heading || '';
  if (!name) return null;
  const children = p.show_children === 'hide' || !c ? [] : (c.children ?? []).filter((x) => x && x.url && x.name);
  const count = p.show_count !== 'hide' && c && typeof c.count === 'number' ? t('gallery.count', { count: c.count }) || t('collection.count', { count: c.count }) : '';
  const photo = p.image === 'beside' && c?.image ? c.image : null;
  const ratio = photo && photo.width && photo.height ? photo.width / photo.height : 1;
  return (
    <section className={`ci${photo ? ' ci--photo' : ''}`} style={{ ...sectionColours(p) }}>
      <Container>
        <div className="ci-grid">
          <div className="ci-text">
            <div className="ci-trail">
              <Breadcrumbs items={[t('navigation.home') ? { name: t('navigation.home'), url: '/' } : null, c?.parent ?? null, { name, url: c?.url ?? null }]} label={t('navigation.breadcrumb')} />
            </div>
            <h1 className="ci-title">{name}</h1>
            {count ? <p className="ci-count">{count}</p> : null}
            {c && c.description.length ? <div className="ci-desc"><RichText value={c.description} /></div> : null}
            {children.length ? (
              <nav aria-label={t('collection.subcategories') || undefined}>
                <ul className="ci-children">
                  {children.map((x) => <li key={x.slug}><a className="uk-chip" href={x.url}>{x.name}</a></li>)}
                </ul>
              </nav>
            ) : null}
          </div>
          {photo ? (
            <div className="ci-photo" style={{ aspectRatio: ratio.toFixed(4) }}>
              <Image image={photo} sizes="(max-width: 899px) 100vw, 34vw" priority />
            </div>
          ) : null}
        </div>
      </Container>
    </section>
  );
}

export const styles = `
& .ci { padding: var(--uk-space-7) 0 var(--uk-space-5); }
& .ci-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--uk-space-7); align-items: end; }
& .ci--photo .ci-grid { grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); }
& .ci-trail { margin-bottom: var(--uk-space-5); font-size: 13px; }
& .ci-title { margin: 0; font-family: var(--uk-font-heading); font-size: var(--uk-heading-xl); font-weight: 400; line-height: 1.04; letter-spacing: -.02em; color: var(--uk-color-heading); text-wrap: balance; }
& .ci-count { margin: var(--uk-space-3) 0 0; font-size: var(--uk-text-sm); color: var(--uk-color-text-muted); font-variant-numeric: tabular-nums; }
& .ci-desc { max-width: 38rem; margin-top: var(--uk-space-5); color: var(--uk-color-text-muted); }
& .ci-desc > p:first-child { font-size: var(--uk-text-lg); line-height: 1.5; color: var(--uk-color-ink); }
& .ci-desc > :last-child { margin-bottom: 0; }
& .ci-children { display: flex; flex-wrap: wrap; gap: var(--uk-space-2); margin: var(--uk-space-5) 0 0; padding: 0; list-style: none; }
& .ci-photo { overflow: hidden; background: var(--uk-color-tile); }
& .ci-photo > .uk-image { width: 100%; height: 100%; object-fit: cover; }
@media (max-width: 899px) {
  & .ci { padding-top: var(--uk-space-5); }
  & .ci--photo .ci-grid { grid-template-columns: minmax(0, 1fr); }
  & .ci-photo { order: -1; }
  & .ci-title { font-size: var(--uk-heading-lg); }
}
`;
