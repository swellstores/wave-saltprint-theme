import type { SiteInfo, Translate } from 'ui-kit';
import { CartDrawerHead, sectionColours } from 'ui-kit';

// The head of the theme's own cart drawer (theme/templates/cart-drawer.json; see AGENTS.md, Cart drawer): ui-kit
// CartDrawerHead, so the platform script finds the title, the count and the close button, keeps this section at the
// drawer's top while the rest scrolls, and puts its "That didn't work" note under it. The title is the cart's (Store
// text cart.title) unless the merchant writes one; the count is the cart's item count; a line under the title (a free
// shipping offer, a delivery promise) is optional. Nothing outside the drawer (a page that holds it shows nothing).
export const schema = {
  label: 'Cart drawer head',
  fields: [
    { id: 'title', type: 'text', label: 'Title', help: 'Leave empty to use the cart\'s title from Store text.' },
    { id: 'count', type: 'select', label: 'Item count beside the title', options: ['show', 'hide'], default: 'show' },
    { id: 'note', type: 'text', label: 'Line under the title', help: 'For example, a shipping offer.' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
  ],
} as const;

type Props = { t: Translate; site?: SiteInfo; title?: string; count?: string; note?: string; background_colour?: string; text_colour?: string };

export default function CartDrawerHeadSection({ t, site, title, count, note, ...colours }: Props) {
  if (!site?.page.drawer) return null;
  return (
    <div style={{ background: 'var(--uk-color-bg)', ...sectionColours(colours) }}>
      <CartDrawerHead labels={{ title: title || t('cart.title'), close: t('common.close') }} count={count !== 'hide'}>
        {note ? <p style={{ margin: 0, fontSize: 'var(--uk-text-xs)', lineHeight: 1.4, color: 'var(--uk-color-text-muted)' }}>{note}</p> : null}
      </CartDrawerHead>
    </div>
  );
}
