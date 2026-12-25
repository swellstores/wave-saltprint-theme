import { useId } from 'react';
import type { ProductData, ProductList, SiteInfo, Translate } from 'ui-kit';
import { ActiveFilters, CardRating, Container, Eyebrow, FilterForm, Heading, Icon, Image, Pagination, Price, QuickAdd, SearchBox, sectionColours, SortSelect, SwatchDot } from 'ui-kit';

// Works as a gallery hangs them: each one whole, at its own proportions (never cropped), with a wall label under it:
// the artist (an attribute the merchant names), the title, its rating (only from a reviews app), the attributes chosen
// for the caption, the edition, and the price or a red dot when it has sold. Three hangs: wall (equal spaces, every
// work standing on the caption line), salon (rows at each work's own shape, like a salon wall) and columns. On a
// collection page's own list it also shows the count, sort, filters and pages; on the search page its search box and
// result count. Everything comes from the store. The wall label's attributes and what a card adds (second photo,
// swatches, quick add) are the theme's own settings (site.theme_settings), the same on every grid.
export const schema = {
  label: 'Gallery grid',
  fields: [
    { id: 'eyebrow', type: 'text', label: 'Eyebrow' },
    { id: 'heading', type: 'text', label: 'Heading', default: 'Works' },
    { id: 'link_label', type: 'text', label: 'Link label' },
    { id: 'link_href', type: 'url', label: 'Link', default: '/products' },
    { id: 'products', type: 'product_list', label: 'Works', max: 48, filters: true, default: { from: 'all', sort: 'newest', limit: 12 } },
    { id: 'layout', type: 'select', label: 'Hang', help: 'Wall uses equal spaces. Salon makes rows that fit each work\'s shape.', options: ['wall', 'salon', 'columns'], default: 'wall' },
    { id: 'columns', type: 'select', label: 'Works across on wide screens', options: ['2', '3', '4', '5'], default: '3' },
    { id: 'phone_columns', type: 'select', label: 'Works across on phones', options: ['2', '1'], default: '2' },
    { id: 'frame', type: 'select', label: 'Wall hang: the tallest a work may hang', help: 'Sets the tallest shape a work may hang, as its width to height.', options: ['portrait', 'square', 'landscape'], default: 'portrait' },
    { id: 'mat', type: 'select', label: 'Mat behind each work', options: ['none', 'mat'], default: 'none' },
    { id: 'show_price', type: 'select', label: 'Prices', options: ['show', 'hide'], default: 'show' },
    { id: 'show_count', type: 'select', label: 'Number of works', help: 'For collection pages.', options: ['show', 'hide'], default: 'show' },
    { id: 'show_sort', type: 'select', label: 'Sort', help: 'For collection and search pages.', options: ['show', 'hide'], default: 'show' },
    { id: 'show_filters', type: 'select', label: 'Filters', help: 'For collection pages.', options: ['show', 'hide'], default: 'show' },
    { id: 'search_box', type: 'select', label: 'Search box and result count', help: 'For the search page.', options: ['hide', 'show'], default: 'hide' },
    { id: 'tone', type: 'select', label: 'Background', options: ['page', 'muted'], default: 'page' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Props = {
  t: Translate; site?: SiteInfo;
  eyebrow?: string; heading?: string; link_label?: string; link_href?: string; products?: ProductList | null;
  layout?: string; columns?: string; phone_columns?: string; frame?: string; mat?: string;
  show_price?: string; show_count?: string; show_sort?: string; show_filters?: string; search_box?: string; tone?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};

// Attribute names from a comma-separated setting, in order.
const namesOf = (v?: string) => String(v ?? '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
// The values of the product's visible attribute with that name (or id), joined; '' without one.
function attrOf(p: ProductData, name: string): string {
  const a = (p.attributes ?? []).find((x) => x && (x.name.trim().toLowerCase() === name || x.id.toLowerCase() === name));
  return a && a.values.length ? a.values.join(', ') : '';
}
// The edition line: "12 of 50 left" when Swell's count is known (stock_count), "Edition of 50", "Unique work" for an
// edition of one, or the attribute's own words ("Open edition"); '' without the attribute.
function editionText(p: ProductData, attr: string | undefined, t: Translate): string {
  const name = namesOf(attr)[0];
  const raw = name ? attrOf(p, name) : '';
  if (!raw) return '';
  const digits = /^\D*(\d[\d,. ]*)/.exec(raw);
  const size = digits ? Number.parseInt(digits[1].replace(/\D/g, ''), 10) : NaN;
  if (!Number.isFinite(size) || size < 1) return raw;
  if (size === 1) return t('artwork.unique') || raw;
  const count = (p as unknown as { stock_count?: unknown }).stock_count;
  if (typeof count === 'number' && Number.isFinite(count) && count >= 0 && p.available) return t('artwork.edition_left', { count: Math.min(Math.floor(count), size), size }) || raw;
  return /^\s*\d[\d,. ]*\s*$/.test(raw) ? t('artwork.edition_of', { size }) || raw : raw;
}
// A one-of-a-kind work (an edition of one, or nothing to choose and no edition) has "sold"; anything else "sold out".
function soldWord(p: ProductData, attr: string | undefined, t: Translate): string {
  const name = namesOf(attr)[0];
  const raw = name ? attrOf(p, name) : '';
  const size = Number.parseInt((/\d[\d,. ]*/.exec(raw)?.[0] ?? '').replace(/\D/g, ''), 10);
  const unique = size === 1 || (!raw && !(p.options ?? []).some((o) => o.variant));
  return (unique ? t('artwork.sold') : '') || t('product.sold_out');
}

// The wall hang's tallest shape, width over height: a taller work hangs narrower in that space.
const CAP: Record<string, number> = { portrait: 0.8, square: 1, landscape: 1.25 };

function Work({ p, level, priority, sizes, o, t }: {
  p: ProductData; level: 2 | 3; priority: boolean; sizes: string; t: Translate;
  o: { artist: string; details: string[]; edition?: string; price: boolean; swatches: boolean; swap: boolean; add: boolean; layout: string; cap: number };
}) {
  const img = p.image;
  const ratio = img && img.width && img.height ? img.width / img.height : 0.8;
  const box = Math.max(ratio, o.cap);
  const artist = o.artist ? attrOf(p, o.artist) : '';
  const meta = o.details.map((d) => attrOf(p, d)).filter(Boolean);
  const edition = editionText(p, o.edition, t);
  const sold = !!p.price && !p.available;
  const status = sold ? soldWord(p, o.edition, t) : p.stock === 'preorder' ? t('product.preorder') : p.stock === 'backorder' ? t('product.backorder') : '';
  const swatched = o.swatches ? (p.options ?? []).find((x) => (x.choices ?? []).some((c) => c.swatch)) : undefined;
  const second = o.swap && img ? (p.images ?? []).find((x) => x && x.url && x.url !== img.url) : undefined;
  return (
    <li className="gg-item" style={{ '--ar': ratio.toFixed(4), '--box': box.toFixed(4), '--ar-grow': Math.min(4, Math.max(0.25, ratio)).toFixed(4) }}>
      <a className="gg-link" href={p.url}>
        <div className="gg-frame">
          {img ? <Image image={img} alt="" sizes={sizes} priority={priority} /> : <span className="gg-empty"><Icon name="sparkle" size={28} /></span>}
          {second ? <span className="gg-alt"><Image image={second} alt="" sizes={sizes} /></span> : null}
        </div>
        <div className="gg-cap">
          {artist ? <p className="gg-artist">{artist}</p> : null}
          {level === 3 ? <h3 className="gg-title">{p.name}</h3> : <h2 className="gg-title">{p.name}</h2>}
          <CardRating rating={p.rating} label={(average, count) => t('product.rated', { average, count })} />
          {meta.length ? <p className="gg-meta">{meta.map((m, i) => <span key={i}>{i ? ' · ' : null}<bdi>{m}</bdi></span>)}</p> : null}
          {edition ? <p className="gg-meta gg-edition">{edition}</p> : null}
          {(o.price && p.price) || status ? (
            <p className="gg-buy">
              {o.price && !sold ? <Price price={p.price} compare={p.compare_at} labels={{ was: t('product.was'), now: t('product.now') }} /> : null}
              {status ? <span className={sold ? 'gg-status gg-status--sold' : 'gg-status'}>{sold ? <i className="gg-dot" aria-hidden="true" /> : null}{status}</span> : null}
            </p>
          ) : null}
          {swatched ? (
            <p className="gg-swatches">
              {swatched.choices.filter((c) => c.swatch).slice(0, 6).map((c) => <SwatchDot key={c.id || c.name} swatch={c.swatch} />)}
              <span className="uk-visually-hidden">{`${swatched.name}: ${swatched.choices.map((c) => c.name).join(', ')}`}</span>
            </p>
          ) : null}
        </div>
      </a>
      {o.add && !sold ? <div className="gg-add"><QuickAdd product={p} labels={{ add: t('product.quick_add'), choose: t('product.choose') }} /></div> : null}
    </li>
  );
}

export default function GalleryGrid(p: Props) {
  const { t } = p;
  const anchor = useId();
  const list = p.products && typeof p.products === 'object' ? p.products : null;
  const items = (Array.isArray(list?.items) ? list.items : []).filter((x) => x && typeof x.id === 'string');
  const main = !!list && Array.isArray(list.sort_options) && list.sort_options.length > 0;
  const search = p.search_box === 'show' && p.site?.page.kind === 'search';
  const query = typeof list?.query === 'string' ? list.query : '';
  const chosen = main && Array.isArray(list.active_filters) ? list.active_filters.length : 0;
  const none = !items.length && !chosen;
  if (none && !search && (!main || !t('collection.empty'))) return null;
  const layout = p.layout === 'salon' || p.layout === 'columns' ? p.layout : 'wall';
  const cols = Math.min(5, Math.max(2, Number.parseInt(p.columns ?? '3', 10) || 3));
  const phone = p.phone_columns === '1' ? 1 : 2;
  // the theme's settings as the platform resolves them (every one, defaults filled in); a value of the wrong kind (or
  // site data without theme settings) is the schema's default
  const ts = p.site?.theme_settings ?? {};
  const word = (id: string, fallback: string) => (typeof ts[id] === 'string' ? ts[id] as string : fallback);
  const on = (id: string, fallback: boolean) => (typeof ts[id] === 'boolean' ? ts[id] as boolean : fallback);
  const o = {
    artist: namesOf(word('artist_attribute', 'Artist'))[0] ?? '', details: namesOf(word('card_details', 'Year, Medium')), edition: word('edition_attribute', 'Edition size'),
    price: p.show_price !== 'hide', swatches: on('card_swatches', false), swap: on('card_second_photo', false), add: on('card_quick_add', false), layout,
    cap: p.frame === 'square' ? CAP.square : p.frame === 'landscape' ? CAP.landscape : CAP.portrait,
  };
  const heading = p.heading || (search ? t('search.search') : '');
  const level = heading ? 3 : 2;
  const sizes = layout === 'salon' ? `(max-width: 699px) ${phone === 1 ? 'calc(100vw - 48px)' : 'calc(50vw - 32px)'}, 33vw`
    : `(max-width: 699px) ${phone === 1 ? 'calc(100vw - 48px)' : 'calc(50vw - 32px)'}, (max-width: 1099px) ${Math.round(100 / Math.min(cols, 3))}vw, ${Math.round(100 / cols)}vw`;
  const countText = main && p.show_count !== 'hide' && !search ? t('gallery.count', { count: list.total }) || t('collection.count', { count: list.total }) : '';
  const filters = main && !search && p.show_filters !== 'hide' && (list.filters.length > 0 || chosen > 0);
  const sort = (main || (search && query)) && p.show_sort !== 'hide' ? (
    <SortSelect
      list={list} anchor={anchor}
      labels={{
        label: t('sort.label'), apply: t('common.apply'), featured: search ? t('search.sort_best_match') : t('sort.featured'), best_selling: t('sort.best_selling'),
        newest: t('sort.newest'), price_asc: t('sort.price_low'), price_desc: t('sort.price_high'), name: t('sort.name'),
      }}
    />
  ) : null;
  const muted = p.tone === 'muted';
  const head = !!(p.eyebrow || heading || p.link_label);
  const className = `gg gg--${layout}${p.mat === 'mat' ? ' gg--mat' : ''}${muted ? ' gg--muted' : ''}${head ? '' : ' gg--headless'}`;
  return (
    <section id={main || search ? anchor : undefined} className={className} style={{ '--gg-cols': String(cols), '--gg-cols-md': String(Math.min(cols, 3)), '--gg-cols-sm': String(phone), ...sectionColours(p) }}>
      <Container>
        {head ? (
          <div className="gg-head">
            <div>
              {p.eyebrow ? <Eyebrow>{p.eyebrow}</Eyebrow> : null}
              {heading ? <Heading level={search ? 1 : 2} size={search ? 'xl' : 'lg'}>{heading}</Heading> : null}
            </div>
            {p.link_label ? <a className="uk-link" href={p.link_href}>{p.link_label}</a> : null}
          </div>
        ) : null}
        {search ? (
          <div className="gg-search">
            <SearchBox query={query} labels={{ field: t('search.field'), button: t('search.search') }} />
            {query ? <p className="gg-count" role="status">{items.length || list?.total ? t('search.results', { count: list?.total ?? items.length, query }) : t('search.empty')}</p> : null}
          </div>
        ) : null}
        {none && main && !search ? <p className="gg-empty-text">{t('collection.empty')}</p> : null}
        {(countText || sort || filters) && !none ? (
          <div className="gg-bar">
            {countText ? <p className="gg-count">{countText}</p> : <span />}
            {sort ? <div className="gg-sort">{sort}</div> : null}
          </div>
        ) : null}
        {filters && t('filter.button') ? (
          // closed even while filters are chosen, so a filtered page opens at its works; the chosen filters' removal
          // links under it
          <>
            <details className="uk-disclosure gg-filters">
              <summary>
                <span className="gg-filters-label"><Icon name="sliders" size={18} />{chosen ? `${t('filter.button')} (${chosen})` : t('filter.button')}</span>
                <Icon name="chevron" size={18} />
              </summary>
              <FilterForm list={list} anchor={anchor} labels={{ apply: t('common.apply'), min: t('filter.min'), max: t('filter.max'), count: t('filter.count_word'), remove: t('filter.remove') }} active={false} />
            </details>
            <ActiveFilters list={list} labels={{ remove: t('filter.remove') }} anchor={anchor} />
          </>
        ) : null}
        {items.length ? (
          <ul className="gg-list">
            {items.map((x, i) => <Work key={x.id} p={x} level={level} priority={(main || search) && i < cols} sizes={sizes} o={o} t={t} />)}
            {layout === 'salon' ? <li className="gg-fill" aria-hidden="true" /> : null}
          </ul>
        ) : chosen && t('filter.empty') ? <p className="gg-empty-text">{t('filter.empty')}</p> : null}
        {main && list.pages > 1 && (list.prev_url || list.next_url) ? (
          <div className="gg-pages">
            <Pagination list={list} prev={t('pagination.previous')} next={t('pagination.next')} label={t('pagination.label')} page={t('pagination.page')} of={t('pagination.of')} anchor={anchor} />
          </div>
        ) : null}
      </Container>
    </section>
  );
}

export const styles = `
& .gg { padding: var(--uk-section-md) 0; }
& .gg--muted { background: var(--uk-color-muted-bg); }
& .gg--headless { padding-top: var(--uk-space-5); }
& .gg-head { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: var(--uk-space-3) var(--uk-space-6); margin-bottom: var(--uk-space-7); }
& .gg-head .uk-heading { margin: 0; }
& .gg-search { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--uk-space-4); max-width: 720px; margin: calc(-1 * var(--uk-space-4)) 0 var(--uk-space-7); }
& .gg-bar { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: var(--uk-space-4); padding-bottom: var(--uk-space-4); border-bottom: 1px solid var(--uk-color-line); }
& .gg-count, & .gg-empty-text { margin: 0; overflow-wrap: anywhere; font-size: var(--uk-text-sm); color: var(--uk-color-text-muted); font-variant-numeric: tabular-nums; }
& .gg-empty-text { font-size: var(--uk-text-md); margin-top: var(--uk-space-6); }
& .gg-sort .uk-inline-form { flex-wrap: nowrap; align-items: center; }
& .gg-sort .uk-field { display: flex; align-items: center; gap: var(--uk-space-2); }
& .gg-sort .uk-label { font-weight: 400; white-space: nowrap; color: var(--uk-color-text-muted); }
& .gg-sort .uk-input, & .gg-sort .uk-button { min-height: 40px; }
& .gg-filters { margin-bottom: var(--uk-space-2); }
& .gg-filters > summary { font-size: var(--uk-text-sm); }
& .gg-filters-label { display: inline-flex; align-items: center; gap: var(--uk-space-2); }
& .gg-filters .uk-filters-form { grid-template-columns: repeat(auto-fill, minmax(min(100%, 200px), 1fr)); align-items: start; gap: var(--uk-space-5) var(--uk-space-6); }
& .gg-filters .uk-filters-form > .uk-button { grid-column: 1 / -1; justify-self: start; }
& .gg-list { list-style: none; margin: var(--uk-space-7) 0 0; padding: 0; }
& .gg-head + .gg-list, & .gg-head + .gg-search + .gg-list { margin-top: 0; }
& .gg-item { position: relative; min-width: 0; }
& .gg-link { display: block; color: inherit; text-decoration: none; }
& .gg-frame { position: relative; display: flex; align-items: flex-end; justify-content: center; }
& .gg-frame > .uk-image { width: 100%; height: 100%; object-fit: contain; object-position: 50% 100%; background: transparent; filter: drop-shadow(0 8px 14px color-mix(in srgb, var(--uk-color-ink) 13%, transparent)); }
& .gg--mat .gg-frame { padding: 9%; background: var(--uk-color-tile); }
& .gg--mat .gg-frame > .uk-image { object-position: 50% 50%; }
& .gg-alt { position: absolute; inset: 0; display: flex; align-items: flex-end; justify-content: center; opacity: 0; }
& .gg--mat .gg-alt { inset: 9%; }
& .gg-alt > .uk-image { width: 100%; height: 100%; object-fit: contain; object-position: 50% 100%; background: transparent; }
& .gg-link:hover .gg-alt, & .gg-link:focus-visible .gg-alt { opacity: 1; }
& .gg-link:hover .gg-frame:has(.gg-alt) > .uk-image, & .gg-link:focus-visible .gg-frame:has(.gg-alt) > .uk-image { opacity: 0; }
& .gg-empty { display: grid; place-items: center; width: 100%; height: 100%; background: var(--uk-color-tile); color: var(--uk-color-text-subtle); }
& .gg-cap { display: grid; gap: 3px; margin-top: var(--uk-space-4); }
& .gg-artist { margin: 0; font-size: var(--uk-text-sm); font-weight: 600; letter-spacing: .01em; color: var(--uk-color-ink); }
& .gg-title { margin: 0; font-family: var(--uk-font-heading); font-size: calc(var(--uk-text-md) + 2px); font-style: italic; font-weight: 400; line-height: 1.3; color: var(--uk-color-heading); text-wrap: balance; }
& .uk-card-rating { display: flex; align-items: center; gap: 6px; margin: 0; font-size: var(--uk-text-xs); color: var(--uk-color-text-muted); line-height: inherit; }
& .uk-card-rating .uk-stars { gap: 2px; color: var(--uk-color-highlight); }
& .uk-card-rating .uk-stars > svg { stroke: none; }
& .uk-card-rating .uk-stars > svg[fill="none"] { display: none; }
& .gg-meta { margin: 0; font-size: var(--uk-text-sm); line-height: 1.45; color: var(--uk-color-text-muted); }
& .gg-buy { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px var(--uk-space-3); margin: 4px 0 0; font-size: var(--uk-text-sm); color: var(--uk-color-ink); font-variant-numeric: tabular-nums; }
& .gg-buy .uk-price { font-weight: 400; }
& .gg-status { display: inline-flex; align-items: center; gap: 7px; color: var(--uk-color-text-muted); }
& .gg-status--sold { color: var(--uk-color-ink); }
& .gg-dot { display: inline-block; width: 9px; height: 9px; border-radius: 50%; background: var(--uk-color-highlight); }
& .gg-swatches { display: flex; flex-wrap: wrap; gap: 6px; margin: 6px 0 0; }
& .gg-swatches .uk-swatch { width: 14px; height: 14px; margin: 0; border-radius: 1px; }
& .gg-add { margin-top: var(--uk-space-3); }
& .gg-pages { margin-top: var(--uk-space-8); }
& .gg--wall .gg-list { display: grid; grid-template-columns: repeat(var(--gg-cols), minmax(0, 1fr)); gap: var(--uk-space-8) clamp(20px, 3vw, 48px); align-items: start; }
& .gg--wall .gg-frame { aspect-ratio: var(--box); }
@supports (grid-template-rows: subgrid) {
  & .gg--wall .gg-item { display: grid; grid-row: span 3; grid-template-rows: subgrid; row-gap: 0; }
  & .gg--wall .gg-link { display: grid; grid-row: span 2; grid-template-rows: subgrid; row-gap: 0; }
  & .gg--wall .gg-frame { align-self: end; }
  & .gg--wall .gg-cap { align-self: start; }
}
& .gg--columns .gg-list { columns: var(--gg-cols); column-gap: clamp(20px, 3vw, 48px); }
& .gg--columns .gg-item { break-inside: avoid; padding-bottom: var(--uk-space-7); }
& .gg--columns .gg-frame, & .gg--salon .gg-frame { aspect-ratio: var(--ar); }
& .gg--salon .gg-list { --gg-row: clamp(190px, 21vw, 320px); display: flex; flex-wrap: wrap; gap: var(--uk-space-7) clamp(18px, 2.4vw, 36px); }
& .gg--salon .gg-item { flex: var(--ar-grow) 1 calc(var(--ar-grow) * var(--gg-row)); }
& .gg--salon .gg-fill { flex: 1000 1 0; height: 0; }
& .gg-link:focus-visible { outline-offset: 6px; }
& .gg-link:hover .gg-title, & .gg-link:focus-visible .gg-title { text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 4px; }
@media (prefers-reduced-motion: no-preference) {
  & .gg-frame > .uk-image { transition: transform .5s cubic-bezier(.2, .7, .2, 1), opacity .35s ease; transform-origin: 50% 100%; }
  & .gg-alt { transition: opacity .35s ease; }
  & .gg-link:hover .gg-frame > .uk-image, & .gg-link:focus-visible .gg-frame > .uk-image { transform: translateY(-4px); }
}
@media (max-width: 1099px) {
  & .gg--wall .gg-list { grid-template-columns: repeat(var(--gg-cols-md), minmax(0, 1fr)); }
  & .gg--columns .gg-list { columns: var(--gg-cols-md); }
}
@media (max-width: 699px) {
  & .gg { padding: var(--uk-section-sm) 0; }
  & .gg-head { margin-bottom: var(--uk-space-6); }
  & .gg--wall .gg-list { grid-template-columns: repeat(var(--gg-cols-sm), minmax(0, 1fr)); gap: var(--uk-space-7) var(--uk-space-4); }
  & .gg--columns .gg-list { columns: var(--gg-cols-sm); column-gap: var(--uk-space-4); }
  & .gg--salon .gg-list { --gg-row: 120px; gap: var(--uk-space-6) var(--uk-space-3); }
  & .gg-title { font-size: var(--uk-text-md); }
  & .gg-cap { margin-top: var(--uk-space-3); }
  & .gg-bar { align-items: center; }
}
@media (hover:none){& .gg-alt{display:none}& .gg-link:hover .gg-frame:has(.gg-alt) > .uk-image, & .gg-link:focus-visible .gg-frame:has(.gg-alt) > .uk-image{opacity:1}}
`;
