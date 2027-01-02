import type { SiteInfo, Translate } from 'ui-kit';
import { ConsentBanner, consentLabels } from 'ui-kit';

// The store's cookie banner as the theme draws it: the one section of theme/templates/cookie-banner.json, which Wave shows
// over every page in place of its own banner while the storefront's "Cookie banner" setting is on (the merchant's, in
// Storefront settings; never the theme's). It is ui-kit's ConsentBanner, so what it asks, its buttons and switches, and
// when it shows stay Wave's: Accept all and Reject all always look alike, it never blocks the page, and nothing that needs
// consent runs before an answer. The theme decides where it sits and how it looks: a bar across the window, a box in the
// middle or a card in the corner, at the bottom or the top, in the theme's colors and fonts. The words are Store text
// (consent; while the site has nothing to sell, the ones that don't speak of a store). theme-core ships no cookie-banner.json: a theme that wants its own adds one with this section (or a section
// of its own that renders <ConsentBanner> once, with section styles on the Platform UI names .uk-consent*).
export const schema = {
  label: 'Cookie banner',
  fields: [
    { id: 'layout', type: 'select', label: 'Layout', options: ['bar', 'box', 'corner'], default: 'bar' },
    { id: 'position', type: 'select', label: 'Position', options: ['bottom', 'top'], default: 'bottom' },
  ],
} as const;

type Props = { site?: SiteInfo; t: Translate; layout?: string; position?: string };

export default function CookieBanner({ site, t, layout, position }: Props) {
  return (
    <ConsentBanner
      layout={layout === 'box' || layout === 'corner' ? layout : 'bar'}
      position={position === 'top' ? 'top' : 'bottom'}
      labels={consentLabels(t, site)}
      site={site}
    />
  );
}
