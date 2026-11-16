import type { ReactElement } from 'react';
import type { ImageData, PageData, ProductData, ProductList, SiteInfo, Translate } from 'ui-kit';
import { Breadcrumbs, Container, Icon, Image, ProductForm, RichText, safeUrl, SellList } from 'ui-kit';

// The work's page: the work hung whole on a quiet wall (never cropped), a zoom that opens it at full size to pan
// across, and its other photos (details, framed, in a room) as thumbnails the platform script brings onto the wall.
// Beside it, held in view while the page scrolls, its wall label: the artist (linked to the artist's page when the
// work's category is the artist), the title, the attributes the merchant picks, the size in both units, the edition
// ("12 of 50 left" when Swell's count is known), and ticks for facts such as signed or certificate; then the buying
// choices (sizes, frames and papers with their prices and swatches, add-ons), the merchant's service lines, up-sells,
// the work's description, every attribute, the merchant's notes and a sizes and framing guide. All from the store.
// The artist and edition attributes, the size's units, the quantity box and the sold work's inquiry link are the theme's
// own settings (site.theme_settings).
export const schema = {
  label: 'Artwork details',
  fields: [
    { id: 'product', type: 'product', label: 'Work', default: 'current' },
    { id: 'details', type: 'text', label: 'Attributes on the wall label, in order (comma-separated)', default: 'Year, Medium, Dimensions', fill: true },
    { id: 'dimensions', type: 'text', label: 'Attribute that holds the size (e.g. 50 × 70 cm)', default: 'Dimensions', fill: true },
    { id: 'facts', type: 'text', label: 'Attributes shown as ticked facts (comma-separated)', default: 'Signed, Certificate', fill: true },
    { id: 'wall', type: 'select', label: 'Wall behind the work', options: ['muted', 'page'], default: 'muted' },
    { id: 'addons', type: 'product_list', label: 'Add-ons in the buy box (the work\'s cross-sells, e.g. a frame)', max: 2, default: { from: 'cross_sells', limit: 2 } },
    { id: 'pairs', type: 'product_list', label: 'Pairs with (the work\'s up-sells)', max: 4, default: { from: 'up_sells', limit: 3 } },
    {
      id: 'promises', type: 'list', label: 'Service lines under the button (shipping, framing, returns)', max: 4,
      item: [
        { id: 'icon', type: 'select', label: 'Icon', options: ['box', 'truck', 'clock', 'return', 'shield', 'check', 'ruler', 'gift'], default: 'check' },
        { id: 'text', type: 'text', label: 'Text' },
      ],
      default: [],
    },
    { id: 'description', type: 'select', label: 'The work\'s description', options: ['open', 'folded'], default: 'open' },
    { id: 'show_details', type: 'select', label: 'Every attribute, in a table', options: ['show', 'hide'], default: 'show' },
    {
      id: 'notes', type: 'list', label: 'Notes on every work (shipping, framing, care)', max: 5,
      item: [
        { id: 'title', type: 'text', label: 'Title' },
        { id: 'body', type: 'textarea', label: 'Text' },
      ],
      default: [],
    },
    { id: 'guide', type: 'content_page', label: 'Sizes and framing guide (a content page)' },
  ],
  blocks: { types: ['text'], max: 4 },
} as const;

type Props = {
  blocks?: ReactElement[]; // core text blocks, under the buy box
  t: Translate; site?: SiteInfo;
  product?: ProductData | null; details?: string; dimensions?: string; facts?: string; wall?: string;
  addons?: ProductList | null; pairs?: ProductList | null; promises?: { icon?: string; text?: string }[];
  description?: string; show_details?: string; notes?: { title?: string; body?: string }[]; guide?: PageData | null;
};

const namesOf = (v?: string) => String(v ?? '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
const attributeOf = (p: ProductData, name: string) => (p.attributes ?? []).find((x) => x && x.values.length && (x.name.trim().toLowerCase() === name || x.id.toLowerCase() === name));
const attrOf = (p: ProductData, name: string) => attributeOf(p, name)?.values.join(', ') ?? '';

// A size in centimeters from words like "50 × 70 cm", "16 x 20 in", "297 x 420 mm" or "A3" (unit: the size's own, else
// the store's: inches for a US store); null when it holds none.
const PAPER: Record<string, [number, number]> = { a0: [84.1, 118.9], a1: [59.4, 84.1], a2: [42, 59.4], a3: [29.7, 42], a4: [21, 29.7], a5: [14.8, 21] };
function sizeOf(text: string, inches: boolean): { w: number; h: number; unit: 'cm' | 'in' } | null {
  const s = text.toLowerCase().replace(/(\d),(\d)/g, '$1.$2');
  const m = /(\d+(?:\.\d+)?)\s*(cm|mm|in|inch|inches|"|″)?\s*[x×]\s*(\d+(?:\.\d+)?)\s*(cm|mm|in|inch|inches|"|″)?/.exec(s);
  if (m) {
    const u = m[4] || m[2] || (inches ? 'in' : 'cm');
    const k = u === 'mm' ? 0.1 : u === 'cm' ? 1 : 2.54;
    const w = Number.parseFloat(m[1]) * k;
    const h = Number.parseFloat(m[3]) * k;
    return w > 0 && h > 0 ? { w, h, unit: k === 2.54 ? 'in' : 'cm' } : null;
  }
  const a = /\ba([0-5])\b/.exec(s);
  const key = a ? `a${a[1]}` : '';
  const paper = key ? PAPER[key] : undefined;
  return paper ? { w: paper[0], h: paper[1], unit: 'cm' } : null;
}

// "12 of 50 left" (Swell's count, when known), "Edition of 50", "Unique work", or the attribute's own words; with the
// share left for the bar.
function editionOf(p: ProductData, attr: string | undefined, t: Translate): { text: string; left: number | null } {
  const name = namesOf(attr)[0];
  const raw = name ? attrOf(p, name) : '';
  if (!raw) return { text: '', left: null };
  const digits = /^\D*(\d[\d,. ]*)/.exec(raw);
  const size = digits ? Number.parseInt(digits[1].replace(/\D/g, ''), 10) : NaN;
  if (!Number.isFinite(size) || size < 1) return { text: raw, left: null };
  if (size === 1) return { text: t('artwork.unique') || raw, left: null };
  const count = (p as unknown as { stock_count?: unknown }).stock_count;
  if (typeof count === 'number' && Number.isFinite(count) && count >= 0 && p.available) {
    const left = Math.min(Math.floor(count), size);
    return { text: t('artwork.edition_left', { count: left, size }) || raw, left: left / size };
  }
  return { text: /^\s*\d[\d,. ]*\s*$/.test(raw) ? t('artwork.edition_of', { size }) || raw : raw, left: null };
}

const YES = /^(yes|true|y|included|signed)$/i;
const NO = /^(no|false|n|none|-)$/i;
const ICONS = ['box', 'truck', 'clock', 'return', 'shield', 'check', 'ruler', 'gift'];

export default function ArtworkDetails(p: Props) {
  const { t } = p;
  const item = p.product && typeof p.product === 'object' && typeof p.product.id === 'string' ? p.product : null;
  if (!item) return <>{p.blocks}</>; // no product: the merchant's text blocks alone
  const site = p.site;
  const own = site?.page.kind === 'product' && item.url === site.page.path;
  const main = item.selected?.image ?? item.image;
  const photos = (Array.isArray(item.images) ? item.images : []).filter((x) => x && x.url);
  const locale = site?.locale || 'en-US';
  const inches = site?.store.country === 'US';
  const number = (n: number) => {
    try {
      return new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(n);
    } catch {
      return String(Math.round(n * 10) / 10);
    }
  };
  // the theme's settings (every one, defaults filled in); a value of the wrong kind, or none, is the schema's default
  const ts = site?.theme_settings ?? {};
  const artistAttr = typeof ts.artist_attribute === 'string' ? ts.artist_attribute : 'Artist';
  const editionAttr = typeof ts.edition_attribute === 'string' ? ts.edition_attribute : 'Edition size';
  // the artist: an attribute; a link to the work's category when the category is the artist (same name)
  const artistName = namesOf(artistAttr)[0] ? attrOf(item, namesOf(artistAttr)[0]) : '';
  const linked = !!artistName && !!item.category && item.category.name.trim().toLowerCase() === artistName.trim().toLowerCase();
  const dimName = namesOf(p.dimensions)[0] ?? '';
  const label = namesOf(p.details).flatMap((name) => {
    const value = attrOf(item, name);
    if (!value) return [];
    if (name !== dimName || ts.size_units === 'as_written') return [value];
    const size = sizeOf(value, inches);
    if (!size) return [value];
    const other = size.unit === 'cm'
      ? t('artwork.size_in', { width: number(size.w / 2.54), height: number(size.h / 2.54) })
      : t('artwork.size_cm', { width: number(size.w), height: number(size.h) });
    return [other ? `${value} · ${other}` : value];
  });
  const edition = editionOf(item, editionAttr, t);
  const facts = namesOf(p.facts).flatMap((name) => {
    const a = attributeOf(item, name);
    if (!a) return [];
    const value = a.values.join(', ');
    return NO.test(value.trim()) ? [] : [YES.test(value.trim()) ? a.name : value];
  });
  const sold = !!item.price && !item.available;
  // a one-of-a-kind work (an edition of one, or no edition and nothing to choose) has "sold"; an edition is "sold out"
  const editionRaw = namesOf(editionAttr)[0] ? attrOf(item, namesOf(editionAttr)[0]) : '';
  const unique = /^\D*1\D*$/.test(editionRaw) || (!editionRaw && !(item.options ?? []).some((o) => o.variant));
  const soldWord = (unique ? t('artwork.sold') : '') || t('product.sold_out');
  // a sold work's "Ask about similar work" (the theme setting sold_enquiry, on unless turned off): an email to the store
  const ask = { href: sold && ts.sold_enquiry !== false && site?.store.support_email ? safeUrl(`mailto:${site.store.support_email}?subject=${encodeURIComponent(item.name)}`) : undefined };
  const attributes = p.show_details === 'hide' ? [] : item.attributes.filter((a) => a.values.length);
  const promises = (p.promises ?? []).filter((x) => x && x.text);
  const notes = (p.notes ?? []).filter((n) => n && (n.title || n.body));
  const guide = p.guide && typeof p.guide === 'object' && Array.isArray(p.guide.content) && p.guide.content.length ? p.guide : null;
  const rating = item.rating && t('product.rating') ? item.rating : null;
  const labels = {
    add: t('product.add_to_cart'), sold_out: t('product.sold_out'), unavailable: t('product.unavailable'), preorder: t('product.preorder'), backorder: t('product.backorder'),
    was: t('product.was'), now: t('product.now'), quantity: ts.quantity_box === true ? t('common.quantity') : '', purchase: t('product.purchase_options'),
    one_time: t('product.one_time'), subscribe: t('product.subscribe'), trial: t('product.trial'), save: (percent: number) => t('product.save', { percent }),
    delivered: (every: string) => t('product.delivered', { every }), billed: (every: string) => t('product.billed', { every }),
    payments: (count: number) => t('product.payments', { count }), trial_then: (days: string, price: string) => t('product.trial_then', { days, price }),
    promise: t('product.promise'), addons: t('product.addons'), addon: (name: string, price: string) => t('product.addon', { name, price }),
  };
  const caption = (ph: ImageData, i: number) => (ph.alt && ph.alt !== item.name ? ph.alt : t('product.photo', { number: i + 1 }) || `${item.name} ${i + 1}`);
  const paragraphs = (text?: string) => String(text ?? '').split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);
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
          <div className="aw-info">
            <div className="aw-label">
              <div className="aw-trail">
                <Breadcrumbs items={[t('navigation.home') ? { name: t('navigation.home'), url: '/' } : null, item.category, { name: item.name, url: item.url }]} label={t('navigation.breadcrumb')} />
              </div>
              {artistName ? <p className="aw-artist">{linked ? <a href={item.category?.url}>{artistName}</a> : artistName}</p> : null}
              {own ? <h1 className="aw-title">{item.name}</h1> : <h2 className="aw-title">{item.name}</h2>}
              {label.length ? <p className="aw-lines">{label.map((x, i) => <span key={i}>{i ? <span className="uk-visually-hidden">, </span> : null}{x}</span>)}</p> : null}
              {rating ? (
                <p className="aw-rating">
                  <span aria-hidden="true">{Array.from({ length: Math.round(Math.min(5, Math.max(0, rating.average))) }, (_, i) => <Icon key={i} name="star" size={14} />)}</span>
                  {t('product.rating', { average: String(Math.round(rating.average * 10) / 10), count: String(rating.count) })}
                </p>
              ) : null}
              {edition.text && !sold ? (
                <div className="aw-edition">
                  {edition.text ? <p>{edition.text}</p> : null}
                  {edition.left !== null && !sold ? <span className="aw-bar" aria-hidden="true"><span style={{ width: `${Math.max(2, Math.round(edition.left * 100))}%` }} /></span> : null}
                </div>
              ) : null}
              {facts.length ? (
                <ul className="aw-facts">
                  {facts.map((f, i) => <li key={i}><Icon name="check" size={16} />{f}</li>)}
                </ul>
              ) : null}
            </div>
            <div className="aw-buy">
              {sold ? (
                // a work that has sold: the gallery's red dot in place of a dead button, and a way to ask about similar work
                <div className="aw-sold-box">
                  <p className="aw-sold"><i className="aw-dot" aria-hidden="true" />{soldWord}</p>
                  {edition.text ? <p className="aw-sold-note">{edition.text}</p> : null}
                  {ask.href && t('artwork.ask') ? <a className="uk-button uk-button--secondary" href={ask.href}>{t('artwork.ask')}</a> : null}
                </div>
              ) : <ProductForm product={item} labels={labels} primary={own} locale={site?.locale} addons={p.addons} />}
              {p.blocks}
              {promises.length ? (
                <ul className="aw-promises">
                  {promises.map((x, i) => <li key={i}><Icon name={(ICONS.includes(x.icon ?? '') ? x.icon : 'check') as 'check'} size={18} />{x.text}</li>)}
                </ul>
              ) : null}
            </div>
            {p.pairs?.items?.length ? (
              <div className="aw-pairs">
                {t('product.pairs_with') ? <h2 className="aw-subhead">{t('product.pairs_with')}</h2> : null}
                <SellList list={p.pairs} labels={{ add: t('product.quick_add'), choose: t('product.choose'), was: t('product.was'), now: t('product.now'), sold_out: t('product.sold_out') }} />
              </div>
            ) : null}
            {item.description.length || attributes.length || notes.length || guide || item.bundle.length ? (
              <div className="aw-more">
                {item.description.length && t('artwork.about') ? (
                  <details className="uk-disclosure" open={p.description !== 'folded'}>
                    <summary>{t('artwork.about')}<Icon name="chevron" size={16} /></summary>
                    <div className="aw-prose"><RichText value={item.description} /></div>
                  </details>
                ) : null}
                {item.bundle.length && t('product.bundle') ? (
                  <details className="uk-disclosure">
                    <summary>{t('product.bundle')}<Icon name="chevron" size={16} /></summary>
                    <ul className="aw-bundle">
                      {item.bundle.map((b, i) => <li key={i}>{`${b.quantity} × `}{b.url ? <a href={b.url}>{b.name}</a> : b.name}</li>)}
                    </ul>
                  </details>
                ) : null}
                {attributes.length && t('artwork.details') ? (
                  <details className="uk-disclosure">
                    <summary>{t('artwork.details')}<Icon name="chevron" size={16} /></summary>
                    <dl className="aw-table">
                      {attributes.map((a) => (
                        <div key={a.id}>
                          <dt>{a.name}</dt>
                          <dd>{a.values.join(', ')}</dd>
                        </div>
                      ))}
                    </dl>
                  </details>
                ) : null}
                {notes.map((n, i) => (
                  <details key={i} className="uk-disclosure">
                    <summary>{n.title}<Icon name="chevron" size={16} /></summary>
                    {paragraphs(n.body).map((x, j) => <p key={j} className="aw-note">{x}</p>)}
                  </details>
                ))}
                {guide ? (
                  <details className="uk-disclosure">
                    <summary>{guide.title}<Icon name="chevron" size={16} /></summary>
                    <div className="aw-prose aw-guide"><RichText value={guide.content} /></div>
                  </details>
                ) : null}
              </div>
            ) : null}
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
& .aw-zoom { position: absolute; top: 12px; right: 12px; z-index: 2; }
& .aw-zoom > summary { display: inline-flex; align-items: center; gap: 6px; min-height: 36px; padding: 0 12px; border-radius: var(--uk-radius-pill); background: var(--uk-color-surface); color: var(--uk-color-ink); font-size: 13px; font-weight: 500; list-style: none; cursor: zoom-in; box-shadow: 0 1px 2px color-mix(in srgb, var(--uk-color-ink) 14%, transparent); }
& .aw-zoom > summary::-webkit-details-marker { display: none; }
& .aw-zoom[open] > summary { cursor: zoom-out; background: var(--uk-color-ink); color: var(--uk-color-bg); }
& .aw-media:has(.aw-zoom[open]) .aw-wall { display: block; padding: 0; overflow: auto; overscroll-behavior: contain; place-items: initial; }
& .aw-media:has(.aw-zoom[open]) .aw-wall > .uk-image { width: 240%; max-width: none; height: auto; filter: none; cursor: grab; }
& .aw-thumbs { display: flex; flex-wrap: wrap; gap: 10px; margin: 12px 0 0; padding: 0; list-style: none; }
& .aw-thumb { display: grid; place-items: center; width: 76px; height: 76px; padding: 6px; background: var(--uk-color-muted-bg); outline-offset: 2px; }
& .aw-thumb > .uk-image { width: 100%; height: 100%; object-fit: contain; background: transparent; }
& .aw-thumb[aria-current="true"] { box-shadow: inset 0 0 0 1.5px var(--uk-color-ink); }
& .aw-info { display: grid; gap: var(--uk-space-6); padding-top: var(--uk-space-2); }
& .aw-label { display: grid; gap: var(--uk-space-2); }
& .aw-trail { margin-bottom: var(--uk-space-3); font-size: 13px; }
& .aw-artist { margin: 0; font-size: var(--uk-text-md); font-weight: 600; color: var(--uk-color-ink); }
& .aw-artist a { color: inherit; text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 4px; }
& .aw-title { margin: 0; font-family: var(--uk-font-heading); font-size: var(--uk-heading-lg); font-weight: 400; font-style: italic; line-height: 1.08; letter-spacing: -.012em; color: var(--uk-color-heading); text-wrap: balance; }
& .aw-lines { display: grid; gap: 2px; margin: var(--uk-space-2) 0 0; font-size: var(--uk-text-sm); color: var(--uk-color-text-muted); }
& .aw-rating { display: flex; align-items: center; gap: 8px; margin: 0; font-size: var(--uk-text-sm); color: var(--uk-color-text-muted); }
& .aw-rating > span { display: inline-flex; gap: 2px; color: var(--uk-color-highlight); }
& .aw-edition { display: grid; gap: 6px; margin-top: var(--uk-space-3); padding: var(--uk-space-3) 0; border-top: 1px solid var(--uk-color-line); border-bottom: 1px solid var(--uk-color-line); font-size: var(--uk-text-sm); font-variant-numeric: tabular-nums; }
& .aw-edition p { margin: 0; }
& .aw-sold { display: inline-flex; align-items: center; gap: 8px; margin: 0; font-size: var(--uk-text-lg); font-weight: 600; }
& .aw-sold-box { display: grid; justify-items: start; gap: var(--uk-space-3); padding: var(--uk-space-4) 0; border-top: 1px solid var(--uk-color-line); border-bottom: 1px solid var(--uk-color-line); }
& .aw-sold-note { margin: 0; font-size: var(--uk-text-sm); color: var(--uk-color-text-muted); }
& .aw-dot { display: inline-block; width: 10px; height: 10px; border-radius: 50%; background: var(--uk-color-highlight); }
& .aw-bar { display: block; height: 3px; background: var(--uk-color-line); }
& .aw-bar > span { display: block; height: 100%; background: var(--uk-color-ink); }
& .aw-facts { display: grid; gap: 6px; margin: var(--uk-space-2) 0 0; padding: 0; list-style: none; font-size: var(--uk-text-sm); }
& .aw-facts li, & .aw-promises li { display: flex; align-items: center; gap: 10px; }
& .aw-buy { display: grid; gap: var(--uk-space-4); }
& .aw-buy .uk-product-price { font-size: var(--uk-text-xl); font-weight: 400; font-variant-numeric: tabular-nums; }
& .aw-buy .uk-option--swatches .uk-choice > span { gap: 0; }
& .aw-buy .uk-option--swatches .uk-swatch { width: 22px; height: 22px; border-radius: 1px; margin-right: 10px; }
& .aw-promises { display: grid; gap: var(--uk-space-2); margin: 0; padding: 0; list-style: none; font-size: var(--uk-text-sm); color: var(--uk-color-text-muted); }
& .aw-promises .uk-icon { color: var(--uk-color-ink); }
& .aw-subhead { margin: 0 0 var(--uk-space-3); font-size: 12px; font-weight: 600; letter-spacing: .14em; text-transform: uppercase; color: var(--uk-color-text-muted); }
& .aw-more { border-top: 1px solid var(--uk-color-line); }
& .aw-prose { font-size: var(--uk-text-md); line-height: 1.65; }
& .aw-prose > :last-child { margin-bottom: 0; }
& .aw-guide { overflow-x: auto; font-size: var(--uk-text-sm); }
& .aw-note { font-size: var(--uk-text-sm); }
& .aw-bundle { display: grid; gap: 6px; margin: 0; padding: 0; list-style: none; font-size: var(--uk-text-sm); }
& .aw-table { display: grid; margin: 0; font-size: var(--uk-text-sm); }
& .aw-table > div { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); gap: var(--uk-space-4); padding: 8px 0; border-top: 1px solid var(--uk-color-line); }
& .aw-table > div:first-child { border-top: 0; }
& .aw-table dt { color: var(--uk-color-text-muted); }
& .aw-table dd { margin: 0; color: var(--uk-color-ink); }
@media (max-width: 899px) {
  & .aw { padding-top: 0; }
  & .aw-grid { grid-template-columns: minmax(0, 1fr); gap: var(--uk-space-6); }
  & .aw-media { position: relative; top: auto; margin: 0 calc(-1 * var(--uk-gutter)); }
  & .aw-wall { aspect-ratio: 4 / 5; max-height: 74vh; padding: var(--uk-space-6); }
  & .aw-zoom { top: 10px; right: calc(var(--uk-gutter) / 2 + 2px); }
  & .aw-thumbs { flex-wrap: nowrap; overflow-x: auto; padding: 0 var(--uk-gutter) 4px; scrollbar-width: none; }
  & .aw-thumb { flex: none; width: 64px; height: 64px; }
}
@media (hover: none) {
  & .aw-zoom { display: none; }
}
`;
