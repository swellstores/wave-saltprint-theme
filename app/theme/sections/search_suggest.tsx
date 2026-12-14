import type { CollectionData, ProductData, ProductList, SiteInfo, Translate } from 'ui-kit';
import { Icon, Image, Price, sectionColours } from 'ui-kit';

// The search box's suggestions as the theme draws them (theme/templates/search-suggest.json; see AGENTS.md, Search
// suggestions): Wave shows this section under the search box as the shopper types, for what they typed (the search's
// own list, as on the search page), and keeps the combobox on the elements marked data-site-suggest-option: the arrow
// keys move through them (aria-selected="true" on the one they are on), Enter follows its link. The store's categories
// whose names hold the words come first, as chips; then the products, each a row with its photo, its name (the words in
// bold), its category and its price; then View all results, with the count. When nothing matches: the words, and a hint.
// Nothing without words (the box shows nothing). Its panel lines up with the search box's end and is wider than a small
// box (width: wide), or as wide as the box (box).
export const schema = {
  label: 'Search suggestions',
  fields: [
    { id: 'products', type: 'product_list', label: 'Products', max: 8, default: { from: 'search', limit: 5 } },
    { id: 'categories', type: 'collection_list', label: 'Categories to match', max: 24, default: { from: 'top', limit: 24 } },
    { id: 'category_count', type: 'select', label: 'Matching categories shown', options: ['0', '2', '3', '4'], default: '3' },
    { id: 'prices', type: 'select', label: 'Prices', options: ['show', 'hide'], default: 'show' },
    { id: 'width', type: 'select', label: 'Width', help: 'Wide lines up with the end of the search box.', options: ['wide', 'box'], default: 'wide' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
  ],
} as const;

export const styles = `
& .ssg { box-sizing: border-box; margin-top: 8px; padding: 6px; border: 1px solid var(--uk-color-line); border-radius: var(--uk-radius-lg); background: var(--uk-color-surface); color: var(--uk-color-ink); box-shadow: var(--uk-shadow-raised); text-align: start; font-size: var(--uk-text-sm); line-height: 1.4; }
& .ssg--wide { width: max(100%, min(460px, calc(100vw - 32px))); margin-inline-start: calc(100% - max(100%, min(460px, calc(100vw - 32px)))); }
& .ssg-group + .ssg-group { margin-top: 6px; padding-top: 6px; border-top: 1px solid var(--uk-color-line); }
& .ssg-label { margin: 6px 10px 6px; font-size: var(--uk-text-xs); font-weight: 600; letter-spacing: .08em; text-transform: uppercase; color: var(--uk-color-text-muted); }
& .ssg-cats { display: flex; flex-wrap: wrap; gap: 6px; padding: 0 10px 8px; }
& .ssg-cat { display: inline-flex; align-items: center; min-height: 32px; padding: 0 14px; border: 1px solid var(--uk-color-line-strong); border-radius: var(--uk-radius-pill); color: var(--uk-color-ink); text-decoration: none; }
& .ssg-cat:hover, & .ssg-cat[aria-selected="true"] { border-color: var(--uk-color-ink); background: var(--uk-color-muted-bg); }
& .ssg-item { display: grid; grid-template-columns: 56px minmax(0, 1fr) auto; align-items: center; gap: 14px; padding: 8px 10px; border-radius: var(--uk-radius-md); color: inherit; text-decoration: none; }
& .ssg-item:hover, & .ssg-item[aria-selected="true"] { background: var(--uk-color-muted-bg); }
& .ssg-media { display: block; width: 56px; aspect-ratio: 1; overflow: hidden; border-radius: var(--uk-radius-sm); background: var(--uk-color-tile); }
& .ssg-media .uk-image { display: block; width: 100%; height: 100%; object-fit: cover; }
& .ssg-text { min-width: 0; }
& .ssg-name { display: -webkit-box; overflow: hidden; -webkit-line-clamp: 2; -webkit-box-orient: vertical; font-weight: 500; color: var(--uk-color-heading); }
& .ssg-name mark { background: transparent; color: inherit; font-weight: 700; }
& .ssg-meta { display: block; margin-top: 2px; overflow: hidden; font-size: var(--uk-text-xs); color: var(--uk-color-text-muted); white-space: nowrap; text-overflow: ellipsis; }
& .ssg-price { white-space: nowrap; }
& .ssg-price .uk-price { flex-direction: column; align-items: flex-end; gap: 0; }
& .ssg-all { display: flex; align-items: center; gap: 10px; margin-top: 6px; padding: 12px 10px; border-top: 1px solid var(--uk-color-line); border-radius: 0 0 var(--uk-radius-md) var(--uk-radius-md); color: var(--uk-color-ink); font-weight: 600; text-decoration: none; }
& .ssg-all:hover, & .ssg-all[aria-selected="true"] { background: var(--uk-color-muted-bg); }
& .ssg-count { display: inline-flex; align-items: center; gap: 8px; margin-inline-start: auto; font-weight: 400; color: var(--uk-color-text-muted); }
& .ssg-empty { padding: 14px 10px 12px; }
& .ssg-empty-title { margin: 0; font-weight: 600; color: var(--uk-color-heading); overflow-wrap: anywhere; }
& .ssg-empty-text { margin: 4px 0 0; color: var(--uk-color-text-muted); }
& [aria-selected="true"] { outline: 2px solid var(--uk-color-accent); outline-offset: -2px; }
@media (max-width: 560px) { & .ssg--wide { width: auto; margin-inline-start: 0; } & .ssg-item { grid-template-columns: 48px minmax(0, 1fr) auto; gap: 12px; } & .ssg-media { width: 48px; } }
`;

type Props = {
  t: Translate; site?: SiteInfo; products?: ProductList | null; categories?: CollectionData[] | null; category_count?: string; prices?: string; width?: string;
  background_colour?: string; text_colour?: string;
};

// A name with the shopper's words in bold where they first appear (as typed, any case).
function marked(name: string, words: string) {
  const at = name.toLowerCase().indexOf(words);
  if (at < 0 || name.slice(at, at + words.length).toLowerCase() !== words) return name;
  return <>{name.slice(0, at)}<mark>{name.slice(at, at + words.length)}</mark>{name.slice(at + words.length)}</>;
}

export default function SearchSuggest({ t, site, products, categories, category_count = '3', prices = 'show', width = 'wide', ...colours }: Props) {
  const list = products && typeof products === 'object' ? products : null;
  const query = typeof list?.query === 'string' ? list.query.trim() : '';
  if (!query) return null;
  const words = query.toLowerCase();
  const items: ProductData[] = Array.isArray(list?.items) ? list.items : [];
  const most = Math.max(0, Math.min(4, Number(category_count) || 0));
  const cats = (Array.isArray(categories) ? categories : []).filter((c) => typeof c?.name === 'string' && c.name.toLowerCase().includes(words)).slice(0, most);
  const priced = prices !== 'hide' && !site?.prices_hidden;
  const productsLabel = t('search.suggest_products');
  const categoriesLabel = t('search.suggest_categories');
  return (
    <div className={width === 'box' ? 'ssg' : 'ssg ssg--wide'} style={{ ...sectionColours(colours) }}>
      {cats.length ? (
        <div className="ssg-group" role="group" aria-label={categoriesLabel || undefined}>
          {categoriesLabel ? <p className="ssg-label" aria-hidden="true">{categoriesLabel}</p> : null}
          <div className="ssg-cats">
            {cats.map((c) => <a key={c.slug} href={c.url} className="ssg-cat" data-site-suggest-option="">{c.name}</a>)}
          </div>
        </div>
      ) : null}
      {items.length ? (
        <div className="ssg-group" role="group" aria-label={productsLabel || undefined}>
          {productsLabel ? <p className="ssg-label" aria-hidden="true">{productsLabel}</p> : null}
          {items.map((p) => (
            <a key={p.id} href={p.url} className="ssg-item" data-site-suggest-option="">
              <span className="ssg-media">{p.image ? <Image image={p.image} alt="" sizes="56px" /> : null}</span>
              <span className="ssg-text">
                <span className="ssg-name">{marked(p.name, words)}</span>
                {p.category?.name ? <span className="ssg-meta">{p.category.name}</span> : null}
              </span>
              {priced && p.price ? <span className="ssg-price"><Price price={p.price} compare={p.compare_at} labels={{ was: t('product.was'), now: t('product.now') }} /></span> : null}
            </a>
          ))}
          <a href={`/search?q=${encodeURIComponent(query)}`} className="ssg-all" data-site-suggest-option="">
            <span>{t('search.view_all')}</span>
            <span className="ssg-count">{list!.total > items.length ? list!.total : null}<Icon name="arrow" size={18} /></span>
          </a>
        </div>
      ) : null}
      {!items.length && !cats.length ? (
        <div className="ssg-empty">
          <p className="ssg-empty-title">{t('search.suggest_empty', { query })}</p>
          {t('search.suggest_hint') ? <p className="ssg-empty-text">{t('search.suggest_hint')}</p> : null}
        </div>
      ) : null}
    </div>
  );
}
