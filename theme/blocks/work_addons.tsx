import type { ProductList, SectionContext, SiteInfo, Translate } from 'ui-kit';
import { pricesHiddenFor, productFormId, quickAddable, sectionProduct } from 'ui-kit';

// A work's block: add-ons the shopper ticks to add with it (its cross-sells by default, e.g. a frame), at most two, each
// with its price; only those that add in one click (nothing to choose, in stock), never the work itself. They go with
// the work's buy button (its section's one product form). Nothing without any, or while prices are hidden.
export const schema = {
  label: 'Add-ons',
  icon: 'cart',
  fields: [
    { id: 'products', type: 'product_list', label: 'Add-ons', help: 'Uses the work\'s cross-sells. For example, a frame.', max: 2, default: { from: 'cross_sells', limit: 2 } },
  ],
} as const;

type Props = { t: Translate; site?: SiteInfo; section?: SectionContext; products?: ProductList | null };

export default function WorkAddons({ t, site, section, products }: Props) {
  const item = sectionProduct(section);
  if (!item || pricesHiddenFor(site, t('product.sign_in_prices'), { label: t('product.prices_pending'), href: site?.theme_settings?.apply_page })) return null;
  const list = (products?.items ?? []).filter((a) => a && typeof a.id === 'string' && a.id !== item.id && quickAddable(a)).slice(0, 2);
  if (!list.length) return null;
  const heading = t('product.addons');
  return (
    <fieldset className="uk-option uk-addons">
      {heading ? <legend className="uk-label">{heading}</legend> : null}
      {list.map((a) => (
        <label key={a.id} className="uk-check">
          <input type="checkbox" name="addon" value={a.id} form={productFormId(item)} />
          <span>{(a.price ? t('product.addon', { name: a.name, price: a.price.formatted }) : '') || a.name}</span>
        </label>
      ))}
    </fieldset>
  );
}
