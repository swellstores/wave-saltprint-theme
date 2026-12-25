import type { SectionContext, Translate } from 'ui-kit';
import { Icon, sectionProduct } from 'ui-kit';

// A work's block: a set's items (how many of each, linked when sold on their own) in a closed fold, then every
// attribute from the store, each name beside its values, in a closed fold under "Details" (unless hidden). Nothing
// without either.
export const schema = {
  label: 'Details',
  icon: 'list',
  fields: [
    { id: 'attributes', type: 'select', label: 'Every attribute, in a table', options: ['show', 'hide'], default: 'show' },
  ],
} as const;

type Props = { t: Translate; section?: SectionContext; attributes?: string };

export default function WorkDetails({ t, section, attributes: shown }: Props) {
  const item = sectionProduct(section);
  if (!item) return null;
  const bundle = item.bundle.length && t('product.bundle') ? item.bundle : [];
  const attributes = shown !== 'hide' && t('artwork.details') ? item.attributes.filter((a) => a.values.length) : [];
  if (!bundle.length && !attributes.length) return null;
  return (
    <div>
      {bundle.length ? (
        <details className="uk-disclosure">
          <summary>{t('product.bundle')}<Icon name="chevron" size={16} /></summary>
          <ul style={{ display: 'grid', gap: 6, margin: 0, padding: 0, listStyle: 'none', fontSize: 'var(--uk-text-sm)' }}>
            {bundle.map((x, i) => <li key={i}>{`${x.quantity} × `}{x.url ? <a href={x.url}>{x.name}</a> : x.name}</li>)}
          </ul>
        </details>
      ) : null}
      {attributes.length ? (
        <details className="uk-disclosure">
          <summary>{t('artwork.details')}<Icon name="chevron" size={16} /></summary>
          <dl style={{ display: 'grid', margin: 0, fontSize: 'var(--uk-text-sm)' }}>
            {attributes.map((a, i) => (
              <div key={a.id} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 3fr)', gap: 'var(--uk-space-4)', padding: '8px 0', borderTop: i ? '1px solid var(--uk-color-line)' : 0 }}>
                <dt style={{ color: 'var(--uk-color-text-muted)' }}>{a.name}</dt>
                <dd style={{ margin: 0, color: 'var(--uk-color-ink)' }}><bdi>{a.values.join(', ')}</bdi></dd>
              </div>
            ))}
          </dl>
        </details>
      ) : null}
    </div>
  );
}
