import type { CollectionData, Translate } from 'ui-kit';
import { Breadcrumbs, Container, Heading, Image, RichText } from 'ui-kit';

export const schema = {
  label: 'Collection header',
  fields: [
    { id: 'collection', type: 'collection', label: 'Collection', default: 'current' },
    { id: 'heading', type: 'text', label: 'Heading', help: 'Shown when the page has no collection.' },
    { id: 'description', type: 'textarea', label: 'Description', help: 'Shown when the page has no collection.' },
    { id: 'home_label', type: 'text', label: 'Breadcrumb: home link', retired: true },
    { id: 'breadcrumb_label', type: 'text', label: 'Breadcrumb name (for screen readers)', retired: true },
    { id: 'show_children', type: 'select', label: 'Subcategories', options: ['show', 'hide'], default: 'show' },
    { id: 'children_label', type: 'text', label: 'Subcategories name (for screen readers)', retired: true },
  ],
} as const;

type Props = {
  t: Translate;
  collection?: CollectionData | null; heading?: string; description?: string; show_children?: string;
  };

// A store collection's trail (Home › its parent category › it), name, description (as the merchant wrote it: links,
// lists, images, tables), image and links to its subcategories: on a collection page the page's own collection by
// default. Without a collection it shows the heading and description set here, and nothing when they are empty.
export default function CollectionHeader({ t, collection, heading, description, show_children }: Props) {
  const c = collection && typeof collection === 'object' ? collection : null;
  const title = c ? c.name : heading;
  const text = c ? (Array.isArray(c.description) ? c.description : []) : description ? [{ kind: 'p' as const, text: description }] : [];
  const image = c?.image ?? null;
  const children = c && show_children !== 'hide' && Array.isArray(c.children) ? c.children : [];
  if (!title && !text.length && !image) return null;
  const copy = (
    <div>
      {c ? (
        <div style={{ marginBottom: 'var(--uk-space-3)' }}>
          <Breadcrumbs items={[t('navigation.home') ? { name: t('navigation.home'), url: '/' } : null, c.parent, { name: c.name, url: c.url }]} label={t('navigation.breadcrumb')} />
        </div>
      ) : null}
      {title ? <Heading level={1} size="xl">{title}</Heading> : null}
      {text.length ? <div style={{ marginTop: 'var(--uk-space-3)', maxWidth: '60ch', color: 'var(--uk-color-text-muted)' }}><RichText value={text} /></div> : null}
      {children.length ? (
        <nav aria-label={t('collection.subcategories') || undefined} style={{ marginTop: 'var(--uk-space-5)' }}>
          <ul className="uk-cluster" style={{ gap: 8, margin: 0, padding: 0, listStyle: 'none' }}>
            {children.map((k) => <li key={k.slug}><a className="uk-chip" href={k.url}>{k.name}</a></li>)}
          </ul>
        </nav>
      ) : null}
    </div>
  );
  return (
    <section style={{ padding: 'var(--uk-space-7) 0 var(--uk-space-5)' }}>
      <Container>
        {image ? (
          <div className="uk-split" style={{ gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 'clamp(24px, 5vw, 64px)', alignItems: 'center' }}>
            {copy}
            {/* never wider than the category's own picture (a 243 px picture drawn 520 px wide was blurry): its column
                holds it at its size, at the column's end */}
            <div className="uk-media" style={{ aspectRatio: '4 / 3', borderRadius: 'var(--uk-radius-image, var(--uk-radius-lg))', width: image.width ? '100%' : undefined, maxWidth: image.width ? `${image.width}px` : undefined, justifySelf: image.width ? 'end' : undefined }}>
              <Image image={image} sizes="(max-width: 900px) calc(100vw - 48px), (max-width: 1200px) calc(47.5vw - 48px), 520px" priority />
            </div>
          </div>
        ) : copy}
      </Container>
    </section>
  );
}
