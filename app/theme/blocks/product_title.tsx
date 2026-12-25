import type { SectionContext, SiteInfo, Translate } from 'ui-kit';
import { Heading, sectionProduct } from 'ui-kit';

// A product section's block: the product's name, the page's heading (h1) on its own page, else an h2. With sku shown,
// the SKU follows on a line of its own, for buyers who order by code: the variant chosen when the page loads, else the
// product's own, and no line when neither has one.
export const schema = {
  label: 'Title',
  icon: 'heading',
  fields: [
    { id: 'sku', type: 'select', label: 'SKU', help: 'Shown under the name, for buyers who order by code.', options: ['hide', 'show'], default: 'hide' },
  ],
} as const;

type Props = { sku?: string; t?: Translate; site?: SiteInfo; section?: SectionContext };

export default function ProductTitle({ sku, t, site, section }: Props) {
  const item = sectionProduct(section);
  if (!item) return null;
  const own = site?.page.kind === 'product' && item.url === site.page.path;
  const heading = <Heading level={own ? 1 : 2} size="xl">{item.name}</Heading>;
  const code = sku === 'show' ? (item.selected?.sku || item.sku || '').trim() : '';
  if (!code) return heading;
  return (
    <>
      {heading}
      <p className="uk-product-sku" style={{ margin: 0, fontSize: 'var(--uk-text-sm)', fontFamily: 'var(--uk-font-mono)', fontVariantNumeric: 'tabular-nums', color: 'var(--uk-color-text-subtle)' }}>
        {t ? <span className="uk-visually-hidden">{`${t('product.sku')} `}</span> : null}
        <bdi>{code}</bdi>
      </p>
    </>
  );
}
