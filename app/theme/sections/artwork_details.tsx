import type { ReactElement } from 'react';
import type { ImageData, ProductData, SiteInfo, Translate } from 'ui-kit';
import { Container, Icon, Image, pricesHiddenFor, ProductInfo } from 'ui-kit';

// The work's page: the work hung whole on a quiet wall (never cropped), a zoom that opens it at full size to pan
// across, and its other photos (details, framed, in a room) as thumbnails the platform script brings onto the wall.
// Beside it, held in view while the page scrolls, a column of blocks the merchant orders, hides and adds to
// (2026-11-25, ui-kit ProductInfo: one product form for the price, options, purchase options, add-ons, quantity and buy
// buttons wherever they sit). By default it is the layout from before blocks: the trail, the artist linked to the
// artist's page when the work's category is the artist, the title, a reviews app's rating (now under the title), the
// wall label (the attributes the merchant picks with the size in both units, the edition, "12 of 50 left" when Swell's
// count is known, and ticks for facts such as signed or certificate), the buying choices (price, sizes, frames and papers with their prices and
// swatches, add-ons, quantity, the button; once a work has sold its Sold notice, the red dot, takes their place), then
// up-sells, the work's description, every attribute in a table and a bundle's items. The merchant's service lines,
// notes (collapsible rows), a sizes and framing guide, text and app blocks go anywhere between them. All from the
// store. The artist and edition attributes, the size's units, the quantity box (still hidden unless the theme's
// "Quantity box" setting is on) and the sold work's inquiry link are the theme's own settings (site.theme_settings).
// The retired fields are what blocks hold now (the label's attributes and facts, add-ons, up-sells, service lines,
// the description's fold, the attributes table, notes, the guide).
export const schema = {
  label: 'Artwork details',
  fields: [
    { id: 'product', type: 'product', label: 'Work', default: 'current' },
    { id: 'details', type: 'text', label: 'Attributes on the wall label, in order (comma-separated)', retired: true },
    { id: 'dimensions', type: 'text', label: 'Attribute that holds the size (e.g. 50 × 70 cm)', retired: true },
    { id: 'facts', type: 'text', label: 'Attributes shown as ticked facts (comma-separated)', retired: true },
    { id: 'wall', type: 'select', label: 'Wall behind the work', options: ['muted', 'page'], default: 'muted' },
    { id: 'addons', type: 'product_list', label: 'Add-ons in the buy box (the work\'s cross-sells, e.g. a frame)', max: 2, retired: true },
    { id: 'pairs', type: 'product_list', label: 'Pairs with (the work\'s up-sells)', max: 4, retired: true },
    {
      id: 'promises', type: 'list', label: 'Service lines under the button (shipping, framing, returns)', max: 4, retired: true,
      item: [
        { id: 'icon', type: 'select', label: 'Icon', options: ['box', 'truck', 'clock', 'return', 'shield', 'check', 'ruler', 'gift'], default: 'check' },
        { id: 'text', type: 'text', label: 'Text' },
      ],
    },
    { id: 'description', type: 'select', label: 'The work\'s description', options: ['open', 'folded'], retired: true },
    { id: 'show_details', type: 'select', label: 'Every attribute, in a table', options: ['show', 'hide'], retired: true },
    {
      id: 'notes', type: 'list', label: 'Notes on every work (shipping, framing, care)', max: 5, retired: true,
      item: [
        { id: 'title', type: 'text', label: 'Title' },
        { id: 'body', type: 'textarea', label: 'Text' },
      ],
    },
    { id: 'guide', type: 'content_page', label: 'Sizes and framing guide (a content page)', retired: true },
  ],
  blocks: {
    types: [
      'product_breadcrumbs', 'artist_name', 'product_title', 'product_rating', 'wall_label', 'sold_notice', 'product_price', 'variant_picker', 'purchase_options',
      'work_addons', 'product_quantity', 'add_to_cart', 'service_lines', 'text', 'pairs_with', 'about_work', 'work_details', 'collapsible_row', 'framing_guide',
      'app_block',
    ],
    max: 30,
    default: [
      { type: 'product_breadcrumbs' }, { type: 'artist_name' }, { type: 'product_title' }, { type: 'product_rating' },
      { type: 'wall_label', props: { details: 'Year, Medium, Dimensions', dimensions: 'Dimensions', facts: 'Signed, Certificate' } }, { type: 'sold_notice' },
      { type: 'product_price' }, { type: 'variant_picker' }, { type: 'purchase_options' }, { type: 'work_addons', props: { products: { from: 'cross_sells', limit: 2 } } },
      { type: 'product_quantity' }, { type: 'add_to_cart' }, { type: 'pairs_with', props: { products: { from: 'up_sells', limit: 3 } } },
      { type: 'about_work', props: { open: 'open' } }, { type: 'work_details', props: { attributes: 'show' } },
    ],
    required: ['add_to_cart'],
    migrate: [
      { block: 'wall_label', props: { details: 'details', dimensions: 'dimensions', facts: 'facts' } },
      { block: 'work_addons', props: { products: 'addons' } },
      { block: 'pairs_with', props: { products: 'pairs' } },
      { add: 'service_lines', props: { promises: 'promises' }, before: 'pairs_with' },
      { block: 'about_work', when: { description: 'folded' }, set: { open: 'folded' } },
      { block: 'work_details', when: { show_details: 'hide' }, set: { attributes: 'hide' } },
      { add: 'collapsible_row', items: 'notes', props: { title: 'title', text: 'body' }, set: { open: 'closed' }, after: 'work_details' },
      { add: 'framing_guide', props: { guide: 'guide' }, after: 'work_details' },
    ],
  },
} as const;

type Props = { blocks?: ReactElement[]; t: Translate; site?: SiteInfo; product?: ProductData | null; wall?: string };

export default function ArtworkDetails(p: Props) {
  const { t } = p;
  const item = p.product && typeof p.product === 'object' && typeof p.product.id === 'string' ? p.product : null;
  if (!item) return <section className="uk-if-blocks"><div className="uk-container uk-container--wide"><div className="uk-product-info">{p.blocks}</div></div></section>; // no product: the merchant’s text blocks alone
  const site = p.site;
  const own = site?.page.kind === 'product' && item.url === site.page.path;
  const main = item.selected?.image ?? item.image;
  const photos = (Array.isArray(item.images) ? item.images : []).filter((x) => x && x.url);
  // a sold work: the Sold notice block shows, and the price and buying blocks hide (aw--sold)
  const sold = !!item.price && !item.available;
  // the theme's "Quantity box" setting (off unless turned on) shows the Quantity block
  const quantity = site?.theme_settings?.quantity_box === true;
  const hidden = pricesHiddenFor(site, t('product.sign_in_prices'), { label: t('product.prices_pending'), href: site?.theme_settings?.apply_page });
  const caption = (ph: ImageData, i: number) => (ph.alt && ph.alt !== item.name ? ph.alt : t('product.photo', { number: i + 1 }) || `${item.name} ${i + 1}`);
  return (
    <section className={`aw${p.wall === 'page' ? ' aw--page' : ''}`}>
      <Container>
        <div className="aw-grid">
          <div className="aw-media">
            <div className="aw-wall">
              {main ? <Image image={main} alt={main.alt || item.name} sizes="(max-width: 899px) calc(100vw - 64px), (max-width: 1200px) calc(50.2vw - 48px), 556px" priority variantImage /> : <span className="aw-empty"><Icon name="sparkle" size={56} /></span>}
            </div>
            {main && t('artwork.zoom') ? (
              <details className="aw-zoom">
                <summary><Icon name="search" size={18} /><span>{t('artwork.zoom')}</span></summary>
              </details>
            ) : null}
            {photos.length > 1 ? (
              <ul className="aw-thumbs" aria-label={t('artwork.photos') || undefined}>
                {photos.map((ph, i) => (
                  <li key={ph.url}>
                    <a href={ph.url} data-site-photo="" aria-current={ph.url === main?.url ? 'true' : undefined} className="aw-thumb">
                      <Image image={ph} alt={caption(ph, i)} sizes="96px" />
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          <div className={`aw-info${sold ? ' aw--sold' : ''}${quantity ? '' : ' aw--noqty'}`}>
            <ProductInfo product={item} primary={own} locale={site?.locale} pricesHidden={hidden} blocks={p.blocks} style={{ gap: 0 }} />
          </div>
        </div>
      </Container>
    </section>
  );
}

export const styles = `
& .aw { padding: var(--uk-space-5) 0 var(--uk-section-sm); }
& .aw-grid { display: grid; grid-template-columns: minmax(0, 1.45fr) minmax(0, 1fr); gap: clamp(32px, 5vw, 88px); align-items: start; }
& .aw-media { position: sticky; top: calc(var(--uk-header-sticky, 0px) + 24px); }
& .aw-wall { display: grid; place-items: center; aspect-ratio: 1 / 1; max-height: calc(100vh - 140px); width: 100%; padding: clamp(24px, 5.5vw, 80px); background: var(--uk-color-muted-bg); overflow: hidden; }
& .aw--page .aw-wall { background: transparent; padding: 0; }
& .aw-wall > .uk-image { width: 100%; height: 100%; object-fit: contain; background: transparent; filter: drop-shadow(0 14px 24px color-mix(in srgb, var(--uk-color-ink) 18%, transparent)); }
& .aw-empty { display: grid; place-items: center; width: 100%; height: 100%; color: var(--uk-color-text-subtle); }
& .aw-zoom { position: absolute; top: 12px; inset-inline-end: 12px; z-index: 2; }
& .aw-zoom > summary { display: inline-flex; align-items: center; gap: 6px; min-height: 36px; padding: 0 12px; border-radius: var(--uk-radius-pill); background: var(--uk-color-surface); color: var(--uk-color-ink); font-size: 13px; font-weight: 500; list-style: none; cursor: zoom-in; box-shadow: 0 1px 2px color-mix(in srgb, var(--uk-color-ink) 14%, transparent); }
& .aw-zoom > summary::-webkit-details-marker { display: none; }
& .aw-zoom[open] > summary { cursor: zoom-out; background: var(--uk-color-ink); color: var(--uk-color-bg); }
& .aw-media:has(.aw-zoom[open]) .aw-wall { display: block; padding: 0; overflow: auto; overscroll-behavior: contain; place-items: initial; }
& .aw-media:has(.aw-zoom[open]) .aw-wall > .uk-image { width: 240%; max-width: none; height: auto; filter: none; cursor: grab; }
& .aw-thumbs { display: flex; flex-wrap: wrap; gap: 10px; margin: 12px 0 0; padding: 0; list-style: none; }
& .aw-thumb { display: grid; place-items: center; width: 76px; height: 76px; padding: 6px; background: var(--uk-color-muted-bg); outline-offset: 2px; }
& .aw-thumb > .uk-image { width: 100%; height: 100%; object-fit: contain; background: transparent; }
& .aw-thumb[aria-current="true"] { box-shadow: inset 0 0 0 1.5px var(--uk-color-ink); }
& .aw-info { padding-top: var(--uk-space-2); }
& .aw-info [data-block]:empty { display: none; }
& .aw-info .uk-product-info > form + * { margin-top: 0 !important; }
& .aw-info .uk-product-info > div:not(.uk-product-rows) > [data-block] + [data-block] { margin-top: var(--uk-space-2); }
& .aw-info .uk-product-info > * + * { margin-top: var(--uk-space-5); }
& .aw-info .uk-product-info > * + :is([data-block-type="artist_name"], [data-block-type="wall_label"], div:not([data-block]):not(.uk-product-rows)) { margin-top: var(--uk-space-2); }
& .aw-info .uk-product-info > * + :is([data-block-type="sold_notice"], [data-block-type="product_price"], [data-block-type="pairs_with"]) { margin-top: var(--uk-space-6); }
& .aw-info .uk-product-info > * + :is([data-block-type="text"], [data-block-type="service_lines"]) { margin-top: var(--uk-space-4); }
& .aw-info .uk-product-info > :is([data-block-type="about_work"], [data-block-type="work_details"], [data-block-type="framing_guide"], .uk-product-rows) { border-top: 1px solid var(--uk-color-line); }
& .aw-info .uk-product-info > * + :is([data-block-type="about_work"], [data-block-type="work_details"], [data-block-type="framing_guide"], .uk-product-rows) { margin-top: var(--uk-space-6); }
& .aw-info .uk-product-info > :is([data-block-type="about_work"], [data-block-type="work_details"], [data-block-type="framing_guide"], .uk-product-rows):not(:empty) + :is([data-block-type="about_work"], [data-block-type="work_details"], [data-block-type="framing_guide"], .uk-product-rows), & .aw-info .uk-product-info > :is([data-block-type="about_work"], [data-block-type="work_details"], [data-block-type="framing_guide"], .uk-product-rows):not(:empty) + :is([data-block-type="about_work"], [data-block-type="work_details"], [data-block-type="framing_guide"], .uk-product-rows):empty + :is([data-block-type="about_work"], [data-block-type="work_details"], [data-block-type="framing_guide"], .uk-product-rows), & .aw-info .uk-product-info > :is([data-block-type="about_work"], [data-block-type="work_details"], [data-block-type="framing_guide"], .uk-product-rows):not(:empty) + :is([data-block-type="about_work"], [data-block-type="work_details"], [data-block-type="framing_guide"], .uk-product-rows):empty + :is([data-block-type="about_work"], [data-block-type="work_details"], [data-block-type="framing_guide"], .uk-product-rows):empty + :is([data-block-type="about_work"], [data-block-type="work_details"], [data-block-type="framing_guide"], .uk-product-rows) { margin-top: 0; border-top: 0; }
& .aw--sold :is([data-block-type="product_price"], [data-block-type="variant_picker"], [data-block-type="purchase_options"], [data-block-type="work_addons"], [data-block-type="product_quantity"], [data-block-type="add_to_cart"]) { display: none !important; }
& .aw--noqty [data-block-type="product_quantity"] { display: none !important; }
& .aw-info [data-block-type="product_title"] > .uk-heading { margin: 0; font-family: var(--uk-font-heading); font-size: var(--uk-heading-lg); font-weight: 400; font-style: italic; line-height: 1.08; letter-spacing: -.012em; color: var(--uk-color-heading); text-wrap: balance; }
& .aw-info .uk-product-rating { gap: 8px; margin: 0; }
& .aw-info [data-block-type="product_rating"] .uk-stars { gap: 2px; color: var(--uk-color-highlight); }
& .aw-info [data-block-type="product_rating"] .uk-stars > svg { width: 14px; height: 14px; stroke: none; }
& .aw-info [data-block-type="product_rating"] .uk-stars > svg[fill="none"] { display: none; }
& .aw-promises li { display: flex; align-items: center; gap: 10px; }
& .aw-info .uk-product-price { font-size: var(--uk-text-xl); font-weight: 400; font-variant-numeric: tabular-nums; }
& .aw-info .uk-option--swatches .uk-choice > span { gap: 0; }
& .aw-info .uk-option--swatches .uk-swatch { width: 22px; height: 22px; border-radius: 1px; margin-inline-end: 10px; }
& .aw-promises { display: grid; gap: var(--uk-space-2); margin: 0; padding: 0; list-style: none; font-size: var(--uk-text-sm); color: var(--uk-color-text-muted); }
& .aw-promises .uk-icon { color: var(--uk-color-ink); }
& .aw-info .uk-pairs-heading { margin: 0 0 var(--uk-space-3); font-size: 12px; font-weight: 600; letter-spacing: .14em; text-transform: uppercase; color: var(--uk-color-text-muted); }
& .aw-prose { font-size: var(--uk-text-md); line-height: 1.65; }
& .aw-prose > :last-child { margin-bottom: 0; }
& .aw-guide { overflow-x: auto; font-size: var(--uk-text-sm); }
& .aw-info .uk-product-rows .uk-disclosure > p { font-size: var(--uk-text-sm); }
& .aw-info .uk-product-rows summary .uk-icon { width: 16px; height: 16px; }
@media (max-width: 899px) {
  & .aw { padding-top: 0; }
  & .aw-grid { grid-template-columns: minmax(0, 1fr); gap: var(--uk-space-6); }
  & .aw-media { position: relative; top: auto; margin: 0 calc(-1 * var(--uk-gutter)); }
  & .aw-wall { aspect-ratio: 4 / 5; max-height: 74vh; padding: var(--uk-space-6); }
  & .aw-zoom { top: 10px; inset-inline-end: calc(var(--uk-gutter) / 2 + 2px); }
  & .aw-thumbs { flex-wrap: nowrap; overflow-x: auto; padding: 0 var(--uk-gutter) 4px; scrollbar-width: none; }
  & .aw-thumb { flex: none; width: 64px; height: 64px; }
}
@media (hover: none) {
  & .aw-zoom { display: none; }
}
`;
