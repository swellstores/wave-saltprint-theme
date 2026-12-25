import type { SiteInfo, Translate } from 'ui-kit';
import { CartAddedClose, CartAddedCount, CartAddedSlot, CartAddedTitle, Icon, sectionColours } from 'ui-kit';

// The notification an add to cart shows, as the theme draws it: the section of theme/templates/cart-added.json (see
// AGENTS.md, After adding to cart), which Wave carries hidden on pages with an add form while the theme's cart setting
// says notification, and the platform script fills and shows at once after an add, in place of its own panel. A card at
// the top right under the sticky header (or at the bottom right; on a phone across the window, a sheet at the bottom):
// a check and the title, the line added (its photo, name, options and price: ui-kit CartAddedSlot), an optional line under
// it (a shipping offer), View cart with the cart's count, Checkout (busy until the cart answers), and Continue shopping.
// A failed add says so in the title, in the sale color, with the line that failed and no links. Its words are Store
// text (cart.added_title, cart.view_cart, cart.checkout, cart.continue, common.close). It renders only there
// (site.page.added): a page that holds it shows nothing.
export const schema = {
  label: 'Added to cart notification',
  fields: [
    { id: 'position', type: 'select', label: 'Position', options: ['top', 'bottom'], default: 'top' },
    { id: 'photo', type: 'select', label: 'Product photo', options: ['show', 'hide'], default: 'show' },
    { id: 'note', type: 'text', label: 'Line under the product', help: 'For example, a shipping offer.' },
    { id: 'continue', type: 'select', label: 'Continue shopping button', options: ['show', 'hide'], default: 'show' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
  ],
} as const;

type Props = { t: Translate; site?: SiteInfo; position?: string; photo?: string; note?: string; continue?: string; background_colour?: string; text_colour?: string };

// The card sits in Wave's window-sized layer (position: absolute in it): under the sticky header at the top, or at the
// bottom, its right edge on the page's (the container's, as the header's cart link); on a phone the window's width less 8 px a side, or a sheet at the bottom. An error (data-site-added-error on the
// section, set by the platform script) keeps the title and the line and hides the rest.
export const styles = `
& .ca { position: absolute; top: calc(var(--uk-header-sticky, 0px) + 12px); inset-inline-end: max(var(--uk-gutter, 16px), calc((100% - var(--uk-container-wide, 1200px)) / 2 + var(--uk-gutter, 16px))); box-sizing: border-box; display: grid; gap: 16px; width: min(400px, calc(100% - 32px)); max-height: calc(100% - var(--uk-header-sticky, 0px) - 28px); overflow-y: auto; overscroll-behavior: contain; padding: 18px 18px 20px; border: 1px solid var(--uk-color-line); border-radius: var(--uk-radius-md); background: var(--uk-color-bg); color: var(--uk-color-ink); box-shadow: var(--uk-shadow-raised); box-shadow: 0 1px 2px color-mix(in srgb, var(--uk-color-ink) 6%, transparent), 0 24px 56px -12px color-mix(in srgb, var(--uk-color-ink) 24%, transparent); font-family: var(--uk-font-body); font-size: var(--uk-text-sm); line-height: 1.45; }
& .ca[data-at="bottom"] { top: auto; bottom: 16px; max-height: calc(100% - 32px); }
& .ca-head { display: flex; align-items: center; gap: 10px; margin: -4px 0 0; margin-inline-end: -6px; }
& .ca-mark { flex: none; display: grid; place-items: center; width: 22px; height: 22px; border-radius: 50%; background: var(--uk-color-success); color: var(--uk-color-bg); font-size: 13px; font-weight: 700; line-height: 1; }
& .ca-mark .ca-bad { display: none; }
& [data-site-added-title] { flex: 1; min-width: 0; margin: 0; color: var(--uk-color-heading); font-family: var(--uk-font-heading); font-size: var(--uk-text-md); font-weight: 600; line-height: 1.3; }
& .ca-head [data-site-added-close] { flex: none; display: grid; place-items: center; width: 36px; height: 36px; margin: 0; padding: 0; border: 0; border-radius: 50%; background: transparent; color: inherit; cursor: pointer; }
& .ca-head [data-site-added-close]:hover { background: var(--uk-color-muted-bg); }
& .ca-line { display: grid; grid-template-columns: 64px minmax(0, 1fr); gap: 14px; align-items: center; }
& .ca-line.ca-text { grid-template-columns: minmax(0, 1fr); }
& .ca-photo { width: 64px; height: 64px; overflow: hidden; border-radius: var(--uk-radius-sm); background: var(--uk-color-tile); }
& .ca-photo [data-site-added-slot]:not([hidden]) { display: block; width: 100%; height: 100%; }
& .ca-photo img { display: block; width: 100%; height: 100%; object-fit: cover; }
& .ca-line:has(.ca-photo > [hidden]) { grid-template-columns: minmax(0, 1fr); }
& .ca-photo:has(> [hidden]) { display: none; }
& .ca-line:not(:has([data-site-added-slot]:not([hidden]))) { display: none; }
& .ca-info { display: grid; gap: 2px; min-width: 0; }
& .ca-info [data-site-added-slot]:not([hidden]) { display: block; }
& .ca-info [data-site-added-slot="name"]:not([hidden]) { display: -webkit-box; overflow: hidden; -webkit-box-orient: vertical; -webkit-line-clamp: 2; color: var(--uk-color-ink); font-weight: 600; }
& .ca-info [data-site-added-slot="options"] { color: var(--uk-color-text-muted); font-size: var(--uk-text-xs); }
& .ca-info [data-site-added-slot="price"] { color: var(--uk-color-text-muted); }
& .ca-note { margin: -4px 0 0; padding: 10px 12px; border-radius: var(--uk-radius-sm); background: var(--uk-color-muted-bg); color: var(--uk-color-text-muted); font-size: var(--uk-text-xs); line-height: 1.4; }
& .ca-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
& .ca-actions .uk-button { min-width: 0; min-height: 46px; padding: 0 14px; }
& .ca-continue { justify-self: center; margin: -6px 0 -4px; padding: 6px 10px; border: 0; background: transparent; color: var(--uk-color-text-muted); font: inherit; font-size: var(--uk-text-sm); text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
& .ca-continue:hover { color: var(--uk-color-ink); }
&[data-site-added-error] .ca-mark { background: var(--uk-color-sale); }
&[data-site-added-error] .ca-mark .ca-ok { display: none; }
&[data-site-added-error] .ca-mark .ca-bad { display: inline; }
&[data-site-added-error] [data-site-added-title] { color: var(--uk-color-sale); }
&[data-site-added-error] .ca-note, &[data-site-added-error] .ca-actions, &[data-site-added-error] .ca-continue { display: none; }
@media (max-width: 599px) {
  & .ca { top: calc(var(--uk-header-sticky, 0px) + 8px); inset-inline-end: 8px; width: calc(100% - 16px); max-height: calc(100% - var(--uk-header-sticky, 0px) - 16px); padding: 16px 16px 18px; }
  & .ca[data-at="bottom"] { top: auto; inset-inline-end: 0; bottom: 0; width: 100%; max-height: calc(100% - 48px); padding-bottom: max(18px, env(safe-area-inset-bottom)); border-width: 1px 0 0; border-radius: var(--uk-radius-md) var(--uk-radius-md) 0 0; }
}
@media (prefers-reduced-motion: no-preference) {
  & .ca { animation: drop .22s cubic-bezier(.2, .7, .3, 1); }
  & .ca[data-at="bottom"] { animation-name: rise; }
}
@keyframes drop { from { opacity: 0; transform: translateY(-8px); } }
@keyframes rise { from { opacity: 0; transform: translateY(16px); } }
`;

export default function CartAdded({ t, site, position, photo, note, continue: more, ...colours }: Props) {
  if (!site?.page.added) return null;
  return (
    <div className="ca" data-at={position === 'bottom' ? 'bottom' : 'top'} style={{ ...sectionColours(colours) }}>
      <div className="ca-head">
        <span className="ca-mark" aria-hidden="true"><span className="ca-ok"><Icon name="check" size={14} /></span><span className="ca-bad">!</span></span>
        <CartAddedTitle label={t('cart.added_title')} />
        <CartAddedClose label={t('common.close')} />
      </div>
      <div className={photo === 'hide' ? 'ca-line ca-text' : 'ca-line'}>
        {photo === 'hide' ? null : <span className="ca-photo"><CartAddedSlot name="image" /></span>}
        <span className="ca-info">
          <CartAddedSlot name="name" />
          <CartAddedSlot name="options" />
          <CartAddedSlot name="price" />
        </span>
      </div>
      {note ? <p className="ca-note">{note}</p> : null}
      <div className="ca-actions">
        <a className="uk-button uk-button--secondary" href="/cart"><CartAddedCount label={t('cart.view_cart')} /></a>
        <a className="uk-button uk-button--primary" href="/checkout">{t('cart.checkout')}</a>
      </div>
      {more === 'hide' ? null : <button type="button" className="ca-continue" data-site-added-close="">{t('cart.continue')}</button>}
    </div>
  );
}
