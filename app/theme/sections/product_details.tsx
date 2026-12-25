import type { ReactElement } from 'react';
import type { ProductData, SiteInfo, Translate } from 'ui-kit';
import { Container, Icon, Image, pricesHiddenFor, ProductInfo } from 'ui-kit';

// Everything about the product comes from the store: its name, photos, price, options, stock, attributes, purchase
// options, bundle items, category and rating. The info column beside the photos is blocks (2026-11-25), in the order the
// merchant sets: the trail, name, rating, price, variant picker, purchase options, quantity and buy buttons share one
// product form wherever they sit (ui-kit ProductInfo), and the description, specifications, collapsible rows, text,
// promises, up-sells, add-ons and app blocks go anywhere between them. The buy buttons can be hidden, never removed. The retired
// fields held a hand-made product (name, price, photos, colors, sizes, reviews, specifications, links), a badge every
// product would show, or what blocks hold now (the quantity box, attributes, up-sells, promises and details: a template
// from before blocks gets them as blocks, blocks-migrate.ts); templates that still hold them save and render, and they
// are not shown.
// The settings (2026-11-30) lay out the photos: their side, the gallery (thumbnails below or beside the large photo, or
// every photo large in a stacked grid), the photos' shape and fit, a zoom, which column stays in view on wide screens
// and the columns' widths. Their defaults are the layout from before them, markup and all: a setting only changes the
// page when it is changed.
export const schema = {
  label: 'Product details',
  fields: [
    { id: 'product', type: 'product', label: 'Product', default: 'current' },
    { id: 'image_position', type: 'select', label: 'Photo position', options: ['left', 'right'], default: 'left' },
    { id: 'gallery', type: 'select', label: 'Gallery', options: ['thumbnails below', 'thumbnails beside', 'stacked grid'], default: 'thumbnails below' },
    { id: 'aspect', type: 'select', label: 'Photo shape', options: ['natural', 'square', 'portrait'], default: 'square' },
    { id: 'fit', type: 'select', label: 'Photo fit', help: 'Cover fills the shape. Contain shows the whole photo. For the square and portrait shapes.', options: ['cover', 'contain'], default: 'cover' },
    { id: 'zoom', type: 'select', label: 'Photo zoom', options: ['off', 'on hover', 'on click'], default: 'off' },
    { id: 'sticky', type: 'select', label: 'Stays in view while scrolling', help: 'On wide screens.', options: ['photos', 'details', 'neither'], default: 'photos' },
    { id: 'split', type: 'select', label: 'Column widths', options: ['photos wider', 'photos much wider', 'even', 'details wider'], default: 'photos wider' },
    { id: 'home_label', type: 'text', label: 'Breadcrumb: home link', retired: true },
    { id: 'breadcrumb_label', type: 'text', label: 'Breadcrumb name (for screen readers)', retired: true },
    { id: 'cta_label', type: 'text', label: 'Add to cart button', retired: true },
    { id: 'sold_out_label', type: 'text', label: 'Button when sold out', retired: true },
    { id: 'unavailable_label', type: 'text', label: 'Button when not for sale', retired: true },
    { id: 'preorder_label', type: 'text', label: 'Button for a pre-order', retired: true },
    { id: 'backorder_label', type: 'text', label: 'Button for a backorder', retired: true },
    { id: 'was_label', type: 'text', label: 'Sale: word before the old price (for screen readers)', retired: true },
    { id: 'now_label', type: 'text', label: 'Sale: word before the new price (for screen readers)', retired: true },
    { id: 'quantity_label', type: 'text', label: 'Quantity label (empty: no quantity box)', retired: true },
    { id: 'show_quantity', type: 'select', label: 'Quantity box', options: ['show', 'hide'], retired: true },
    { id: 'purchase_label', type: 'text', label: 'Purchase options heading', retired: true },
    { id: 'one_time_label', type: 'text', label: 'One-time purchase', retired: true },
    { id: 'subscribe_label', type: 'text', label: 'Subscription', retired: true },
    { id: 'trial_label', type: 'text', label: 'Trial', retired: true },
    { id: 'pairs', type: 'product_list', label: 'Pairs with (the product’s up-sells)', max: 4, retired: true },
    { id: 'show_attributes', type: 'select', label: 'Product attributes', options: ['show', 'hide'], retired: true },
    { id: 'bundle_label', type: 'text', label: 'Bundle items heading', retired: true },
    { id: 'rating_label', type: 'text', label: 'Rating ({average} and {count} are filled in)', retired: true },
    {
      id: 'points', type: 'list', label: 'Promises', max: 4, retired: true,
      item: [
        { id: 'icon', type: 'select', label: 'Icon', options: ['truck', 'return', 'shield', 'leaf', 'clock', 'check'], default: 'check' },
        { id: 'text', type: 'text', label: 'Text' },
      ],
    },
    {
      id: 'details', type: 'list', label: 'Details on every product (put product facts in its description or attributes)', max: 6, retired: true,
      item: [
        { id: 'title', type: 'text', label: 'Title' },
        { id: 'body', type: 'textarea', label: 'Text' },
      ],
    },
    { id: 'breadcrumbs', type: 'list', label: 'Breadcrumb', retired: true, item: [{ id: 'label', type: 'text' }, { id: 'href', type: 'url' }] },
    { id: 'title', type: 'text', label: 'Product name', retired: true },
    { id: 'rating', type: 'text', label: 'Stars', retired: true },
    { id: 'reviews_label', type: 'text', label: 'Reviews label', retired: true },
    { id: 'reviews_href', type: 'url', label: 'Reviews link', retired: true },
    { id: 'price', type: 'text', label: 'Price', retired: true },
    { id: 'price_note', type: 'text', label: 'Price note', retired: true },
    { id: 'description', type: 'textarea', label: 'Description', retired: true },
    { id: 'quick_specs', type: 'list', label: 'Key specifications', retired: true, item: [{ id: 'label', type: 'text' }, { id: 'value', type: 'text' }] },
    { id: 'image', type: 'image', label: 'Image', retired: true },
    { id: 'artwork', type: 'text', label: 'Artwork', retired: true },
    { id: 'colour_label', type: 'text', label: 'Color label', retired: true },
    { id: 'colours', type: 'list', label: 'Colors', retired: true, item: [{ id: 'swatch', type: 'text' }, { id: 'name', type: 'text' }] },
    { id: 'size_label', type: 'text', label: 'Size label', retired: true },
    { id: 'sizes', type: 'list', label: 'Sizes', retired: true, item: [{ id: 'label', type: 'text' }] },
    { id: 'selected_size', type: 'text', label: 'Selected size', retired: true },
    { id: 'cta_href', type: 'url', label: 'Button link', retired: true },
    { id: 'badge', type: 'text', label: 'Badge', retired: true },
  ],
  blocks: {
    types: [
      'product_breadcrumbs', 'product_title', 'product_rating', 'product_price', 'variant_picker', 'purchase_options', 'product_quantity', 'add_to_cart',
      'product_description', 'product_specs', 'product_stock', 'collapsible_row', 'text', 'video', 'pairs_with', 'bundle_items', 'product_volume_prices', 'promises', 'product_addons', 'app_block',
    ],
    max: 30,
    default: [
      { type: 'product_breadcrumbs' }, { type: 'product_title' }, { type: 'product_rating' }, { type: 'product_price' }, { type: 'variant_picker' },
      { type: 'purchase_options' }, { type: 'product_quantity' }, { type: 'add_to_cart' }, { type: 'pairs_with', props: { products: { from: 'up_sells', limit: 3 } } },
      { type: 'product_description' }, { type: 'bundle_items' }, { type: 'product_specs' },
    ],
    required: ['add_to_cart'],
    // a template from before blocks: its old settings as blocks (blocks-migrate.ts)
    migrate: [
      { block: 'product_quantity', when: { show_quantity: 'hide' }, hide: true },
      { block: 'product_specs', when: { show_attributes: 'hide' }, hide: true },
      { block: 'pairs_with', props: { products: 'pairs' } },
      { add: 'promises', props: { points: 'points' }, after: 'product_specs' },
      { add: 'collapsible_row', items: 'details', props: { title: 'title', text: 'body' }, set: { open: 'closed' }, first: { open: 'open' }, after: 'product_specs' },
    ],
  },
} as const;

// The Title block's heading has no margin in a product column (ui-kit.css); here it keeps its room above the rating or
// whatever follows it in the heading. The gallery stays in view beside the info column (under a sticky header:
// --uk-header-sticky) only while there are two columns: on a phone (one column, ui-kit's .uk-split up to 900 px) it
// scrolls with the page, never over the name and price. The settings' classes (never on a default layout): pd-right
// (the photos in the second column), pd-stick-details or pd-stick-neither (the details column stays in view instead, or
// neither; a stacked grid, long by design, never does), pd-beside (the thumbnails in a column beside the large photo on
// wide screens, the outer side; below it on a phone), pd-stacked (the other photos large, two to a row), pd-contain (the
// whole photo in its shape). A zoom is [data-site-zoom] on a large photo: "hover" zooms where the pointer is while it is
// over the photo, "click" from a click to the next (a tap in either); the platform script moves the zoom's center with
// the pointer (--uk-zoom-x, --uk-zoom-y) and keeps data-zoomed after a click; without it a hover zooms on the middle.
// The thumbnail of the photo shown has a ring, drawn over its photo (a column of thumbnails that scrolls clips one around it).
export const styles = `
& .uk-product-head > [data-block-type="product_title"]:has(~ [data-block]:not(:empty)) > .uk-heading:last-child { margin-bottom: .45em; }
@media (min-width: 901px) { & .uk-split:not(.pd-stick-details):not(.pd-stick-neither) > .pd-gallery:not(.pd-stacked) { position: sticky; top: calc(var(--uk-header-sticky, 0px) + 24px); } }
@media (min-width: 901px) { & .pd-stick-details > .uk-product-info { position: sticky; top: calc(var(--uk-header-sticky, 0px) + 24px); } }
@media (min-width: 901px) { & .pd-right > .pd-gallery { order: 1; } }
& .pd-thumbs { display: grid; grid-template-columns: repeat(auto-fill, minmax(88px, 1fr)); gap: 12px; margin: 12px 0 0; padding: 0; list-style: none; }
@media (min-width: 901px) { & .pd-beside { display: grid; grid-template-columns: 88px minmax(0, 1fr); gap: 12px; align-items: start; } }
@media (min-width: 901px) { & .pd-beside > .pd-thumbs { order: -1; grid-template-columns: minmax(0, 1fr); align-content: start; align-self: stretch; margin: 0; overflow-y: auto; contain: size; scrollbar-width: thin; } }
@media (min-width: 901px) { & .pd-right .pd-beside { grid-template-columns: minmax(0, 1fr) 88px; } }
@media (min-width: 901px) { & .pd-right .pd-beside > .pd-thumbs { order: 1; } }
& a[data-site-photo][aria-current="true"]::after { content: ""; position: absolute; inset: 0; border-radius: inherit; box-shadow: inset 0 0 0 2px var(--uk-color-ink), inset 0 0 0 4px var(--uk-color-bg); }
& .pd-stack { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; align-items: start; margin: 12px 0 0; padding: 0; list-style: none; }
& .pd-contain .uk-media > img { object-fit: contain; }
& [data-site-zoom] { cursor: zoom-in; }
& [data-site-zoom] > img { transition: transform .25s ease; transform-origin: var(--uk-zoom-x, 50%) var(--uk-zoom-y, 50%); }
& [data-site-zoom][data-zoomed] { cursor: zoom-out; }
& [data-site-zoom][data-zoomed] > img { transform: scale(2); }
@media (hover: hover) { & [data-site-zoom="hover"]:hover > img { transform: scale(2); } }
@media (prefers-reduced-motion: reduce) { & [data-site-zoom] > img { transition: none; } }
`;

type Props = {
  blocks?: ReactElement[]; t: Translate; product?: ProductData | null; site?: SiteInfo;
  image_position?: string; gallery?: string; aspect?: string; fit?: string; zoom?: string; sticky?: string; split?: string;
};

// A select's value, else its default (a value no option names: a template from before a setting).
const pick = <T extends string>(v: unknown, options: readonly T[], dflt: T): T => (options.includes(v as T) ? (v as T) : dflt);
// The columns' shares (photos, details): "photos wider" is the layout from before the setting.
const SPLITS: readonly [string, number, number][] = [['photos wider', 1.15, 1], ['photos much wider', 1.5, 1], ['even', 1, 1], ['details wider', 1, 1.25]];
const SQUARE = '1 / 1';
const PORTRAIT = '4 / 5';
const THUMB = 88; // a thumbnail column's width beside the photo, and the gap after it (12)
// The large photo's sizes: the whole width less the gutters on a phone; on wider screens its column's share of the
// container's width (to 1200 px: 100vw less 96 px of gutters and a 6vw gap), less `less` px (a thumbnail column). A
// stacked grid's other photos (half): half of that, less half the gap between them.
const sizesOf = (share: number, less = 0, half = false) =>
  `(max-width: 900px) calc(${half ? '50vw - 30px' : '100vw - 48px'}), (max-width: 1200px) calc(${(94 * share).toFixed(1)}vw - ${Math.round(96 * share + less)}px), ${Math.round(1032 * share - less)}px`;

// The gallery: the selected variant's photo (else the product's first) large, marked for the platform script, which
// swaps it for the chosen variant's; then every photo of the product as a thumbnail, wrapping (below it, or in a column
// beside it), or (a stacked grid) every other photo large, two to a row; a plain tile without one. Beside it: the info
// column of blocks (ProductInfo: one product form for them all). Nothing but the blocks without a product.
// Only the page's own product (its address is the page's) has the page's heading (h1, the Title block's) and the primary
// form (the one whose choice goes into the address). Each thumbnail links to its photo, which the platform script shows
// in the large image instead (data-site-photo); its name is the photo's caption (its alt, when that is not the product's
// name), else "Photo 2" in the store's words. A natural shape is the large photo's own (a square without one); the
// thumbnails stay square.
export default function ProductDetails(p: Props) {
  const { t } = p;
  const item = p.product && typeof p.product === 'object' ? p.product : null;
  // no product (none chosen, or a deleted one): the blocks that need none, laid out as the info column; none of them, nothing
  if (!item) return <section className="uk-if-blocks uk-section uk-section--sm"><Container><div className="uk-product-info">{p.blocks}</div></Container></section>;
  const own = p.site?.page.kind === 'product' && item.url === p.site.page.path;
  const main = item.selected?.image ?? item.image;
  const photos = Array.isArray(item.images) ? item.images : [];
  const right = pick(p.image_position, ['left', 'right'], 'left') === 'right';
  const gallery = pick(p.gallery, ['thumbnails below', 'thumbnails beside', 'stacked grid'], 'thumbnails below');
  const aspect = pick(p.aspect, ['natural', 'square', 'portrait'], 'square');
  const contain = pick(p.fit, ['cover', 'contain'], 'cover') === 'contain';
  const zoomTo = pick(p.zoom, ['off', 'on hover', 'on click'], 'off');
  const zoom = zoomTo === 'on hover' ? 'hover' : zoomTo === 'on click' ? 'click' : undefined;
  const sticky = pick(p.sticky, ['photos', 'details', 'neither'], 'photos');
  const [, photoShare, detailShare] = SPLITS.find((x) => x[0] === p.split) ?? SPLITS[0];
  const stacked = gallery === 'stacked grid';
  const beside = gallery === 'thumbnails beside' && photos.length > 1;
  const shapeOf = (ph: typeof main) => (aspect === 'portrait' ? PORTRAIT : aspect === 'natural' && ph?.width && ph.height ? `${ph.width} / ${ph.height}` : SQUARE);
  const share = photoShare / (photoShare + detailShare);
  const cols = right ? [detailShare, photoShare] : [photoShare, detailShare];
  const split = ['uk-split', right && 'pd-right', sticky !== 'photos' && `pd-stick-${sticky}`].filter(Boolean).join(' ');
  const galleryClass = ['pd-gallery', beside && 'pd-beside', stacked && 'pd-stacked', contain && 'pd-contain'].filter(Boolean).join(' ');
  const radius = 'var(--uk-radius-image, var(--uk-radius-lg))';
  // a stacked grid's other photos: every photo but the large one (with its place among the product's photos)
  const rest = stacked ? photos.flatMap((ph, i) => (ph.url === main?.url ? [] : [{ ph, i }])) : [];
  // the thumbnails, each a link to its photo
  const thumbs = photos.map((ph, i) => (
    <li key={i}>
      <a href={ph.url} data-site-photo="" aria-current={ph.url === main?.url ? 'true' : undefined} className="uk-media" style={{ aspectRatio: '1 / 1', borderRadius: 'var(--uk-radius-sm)' }}>
        <Image image={ph} alt={ph.alt && ph.alt !== item.name ? ph.alt : t('product.photo', { number: i + 1 }) || `${item.name} ${i + 1}`} sizes="120px" />
      </a>
    </li>
  ));
  return (
    <section style={{ padding: 'var(--uk-space-7) 0 var(--uk-space-8)' }}>
      <Container>
        <div className={split} style={{ gridTemplateColumns: `minmax(0, ${cols[0]}fr) minmax(0, ${cols[1]}fr)`, gap: 'clamp(32px, 6vw, 72px)', alignItems: 'start' }}>
          <div className={galleryClass}>
            <div className="uk-media" style={{ position: 'relative', aspectRatio: shapeOf(main), borderRadius: radius }} data-site-zoom={main ? zoom : undefined}>
              {main ? (
                <Image image={main} sizes={sizesOf(share, beside ? THUMB + 12 : 0)} priority variantImage />
              ) : (
                <span className='uk-media-icon' style={{ display: 'inline-grid', color: 'var(--uk-color-text-subtle)' }}><Icon name="bag" size={72} /></span>
              )}
            </div>
            {stacked ? (rest.length ? (
              <ul className="pd-stack">
                {rest.map(({ ph, i }) => (
                  <li key={i}>
                    <div className="uk-media" style={{ aspectRatio: shapeOf(ph), borderRadius: radius }} data-site-zoom={zoom}>
                      <Image image={ph} alt={ph.alt && ph.alt !== item.name ? ph.alt : t('product.photo', { number: i + 1 }) || `${item.name} ${i + 1}`} sizes={sizesOf(share / 2, 6, true)} />
                    </div>
                  </li>
                ))}
              </ul>
            ) : null) : photos.length < 2 ? null : beside ? (
              <ul className="pd-thumbs">{thumbs}</ul>
            ) : (
              <ul style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(88px, 1fr))', gap: 12, margin: '12px 0 0', padding: 0, listStyle: 'none' }}>{thumbs}</ul>
            )}
          </div>
          <ProductInfo
            product={item} primary={own} locale={p.site?.locale} blocks={p.blocks} style={{ paddingTop: 4 }}
            pricesHidden={pricesHiddenFor(p.site, t('product.sign_in_prices'), { label: t('product.prices_pending'), href: p.site?.theme_settings?.apply_page })}
          />
        </div>
      </Container>
    </section>
  );
}
