import type { SectionContext, SiteInfo, Translate } from 'ui-kit';
import { pricesHiddenFor, ProductVolumePrices, sectionProduct } from 'ui-kit';

// A product section's block: the product's quantity prices from Swell, a row for each quantity, kept with the variant
// chosen. Nothing for a product without any, or while prices are hidden. Its looks are ui-kit.css's .uk-volume-prices.
export const schema = { label: 'Volume prices', icon: 'tag', fields: [] } as const;

type Props = { t: Translate; site?: SiteInfo; section?: SectionContext };

export default function VolumePrices({ t, site, section }: Props) {
  return (
    <ProductVolumePrices
      product={sectionProduct(section)}
      labels={{
        title: t('product.volume_prices'), from: (min) => t('product.volume_from', { min }),
        range: (min, max) => t('product.volume_range', { min, max }), each: (price) => t('product.volume_each', { price }),
      }}
      pricesHidden={pricesHiddenFor(site, t('product.sign_in_prices'), { label: t('product.prices_pending'), href: site?.theme_settings?.apply_page })}
    />
  );
}
