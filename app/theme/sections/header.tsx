import type { ReactElement } from 'react';
import { CartLink, Container, Icon, LocalizationMenu, NavMenu, Notice, PageLoadBar, safeUrl, sectionColours } from 'ui-kit';
import type { MenuData, SiteInfo, Translate } from 'ui-kit';

export const schema = {
  label: 'Header',
  fields: [
    { id: 'menu', type: 'menu', label: 'Menu', default: 'main_menu' },
    // split (2026-12-02): the logo on the left, the menu in the middle of the row, search, account and cart on the right
    { id: 'layout', type: 'select', label: 'Layout', options: ['left', 'centered', 'split'], default: 'left' },
    { id: 'over_hero', type: 'select', label: 'Over the home page’s first section', help: 'For a full-width hero image.', options: ['no', 'yes'], default: 'no' },
    // the shopper's language and currency switcher, here too (the footer always has it); shown only to stores with two or
    // more languages or currencies
    { id: 'localization', type: 'select', label: 'Language and currency switcher', help: 'Shown when the store has more than one language or currency.', options: ['hide', 'show'], default: 'hide' },
    // the cart icon: the cart page, or the cart drawer (ui-kit CartLink opens="drawer"; while the theme's cart setting
    // opens the drawer after an add, off the cart page; without the script, the cart page)
    { id: 'cart_link', type: 'select', label: 'Cart icon opens', options: ['page', 'drawer'], default: 'page' },
    // the bar while the next page loads: Wave's (standard), or the header's own hairline at the window's top (line: ui-kit
    // PageLoadBar, in the progress tokens or the accent; theme-owned-ui.md Phase 6a)
    { id: 'load_bar', type: 'select', label: 'Page-load bar', options: ['standard', 'line'], default: 'standard' },
    // a button at the end of the row, for what the site is for ("Get a demo", "Book a visit"); shown once it has both
    { id: 'button_label', type: 'text', label: 'Button label' },
    { id: 'button_href', type: 'url', label: 'Button link' },
    { id: 'menu_label', type: 'text', label: 'Menu button label', retired: true },
    { id: 'search_label', type: 'text', label: 'Search label', retired: true },
    { id: 'account_label', type: 'text', label: 'Account label', retired: true },
    { id: 'cart_label', type: 'text', label: 'Cart label', retired: true },
    { id: 'home_label', type: 'text', label: 'Home link label (a logo without alt text)', retired: true },
    { id: 'error_message', type: 'text', label: 'Message when an action fails', retired: true },
    { id: 'store_name', type: 'text', label: 'Store name', retired: true },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
  // Links typed into the header before it showed the store's menu: still shown after the menu's links.
  blocks: { types: ['nav_link'], max: 8 },
} as const;

type Props = {
  t: Translate;
  menu?: MenuData | null; layout?: string; over_hero?: string; localization?: string; cart_link?: string; load_bar?: string; button_label?: string; button_href?: string; background_colour?: string; text_colour?: string; accent_colour?: string;  site?: SiteInfo; blocks: ReactElement[];
};

// A text's width at 16 px, generously: 16 px a CJK or other full-width character, 20 an emoji, 10.5 a capital, 8 any
// other; marks and joiners none.
const WIDE_RE = /[\u1100-\u115f\u2e80-\ua4cf\uac00-\ud7a3\uf900-\ufaff\ufe30-\ufe4f\uff00-\uff60\uffe0-\uffe6\u{20000}-\u{3fffd}]/u;
const MAX_NAME_WIDTH = 440; // the store's name as the logo, on one row while there is room
const textWidth = (s: string) =>
  [...s].reduce((w, c) => w + (/[\p{M}\u200d]/u.test(c) ? 0 : /\p{Extended_Pictographic}/u.test(c) ? 20 : WIDE_RE.test(c) ? 16 : /\p{Lu}/u.test(c) ? 10.5 : 8), 0);

// Whether the menu's links fit on the header's row beside the logo, the search box, the account link and the cart, as
// a ui-kit fold class: '' (they fit from 901 px wide; the menu button below), uk-fold-lg (they fit from 1200 px; the
// menu button below) or uk-fold-all (they never fit; the menu button at every width), and the search box's widest (box,
// px). Where they fit only without the search box, it gives way to its button (hdr-tight-md: from 901 to 1199 px;
// hdr-tight-lg: from 1200 px; styles below), so a desktop shopper sees the store's links before a search box (2026-12-24
// review: six short links behind the menu button at 1440 px, beside an empty box). The widths are generous estimates:
// each link's text (textWidth) with ui-kit's 32 px between links and 22 px for a dropdown's chevron, 100 px a stored link,
// the store's name at 1.7 times its textWidth (26 px type), the logo's width (its most, 240 px, when its size is
// unknown), the search box at its narrowest at 901 px (120 px), the container's gutters and the row's gaps. From 1200 px
// the row stops growing (the container's 1200 px) while the box grows with the window (14vw), so the links get the row
// from 1200 px when they fit beside the box at its narrowest, and the box then stops at what they leave it less 32 px (at
// most 240 px), never pushing them behind the menu button on a wide screen (2026-11-23 usability test: five short links
// folded at 1440 px, counted beside a 240 px box). Beside no box the links have as much to spare (80 px: the box's 32,
// and the 48 it can narrow), 16 px of it from each gap between them, which narrows before they would wrap.
// The other layouts have no box: split has equal sides, each as wide as the wider of the logo and the icons; centered
// gives the links a row of their own, two when they are many.
// The cart's count beside its label once the cart has a line (ui-kit .uk-cart-link [data-site-slot]: at least 20 px and
// its gap; 2026-11-23 usability test: at 1568 px the count pushed the store's name onto two lines and the last link onto a
// second row), counted whether or not it shows, so adding to the cart never changes the row. The language and currency
// switcher is counted where it shows, and so is the button (button: its width, 0 without one).
// shop false (site.shop: the site has nothing to sell yet): no search and no cart, so neither is counted, and the links have
// as much to spare as beside no box.
const COUNT = 30;
const BUTTON_MAX = 260; // the button's widest: a longer label takes two lines
const buttonWidth = (label: string) => (label ? Math.min(BUTTON_MAX, textWidth(label) * 0.95 + 36) + 12 : 0); // its padding, and the space before it
function foldOf(menu: MenuData | null | undefined, links: number, logo: number, account: boolean, cart: string, switcher: number, layout?: string, shop = true, button = 0): { fold: string; box: number; nav: number } {
  const items = (menu?.items ?? []).filter((i) => i && typeof i.name === 'string');
  const n = items.length + links;
  if (!n) return { fold: '', box: 240, nav: 0 };
  const nav = Math.ceil(items.reduce((w, i) => w + textWidth(i.name) + (i.items?.length ? 22 : 0), 0) + links * 100 + 32 * (n - 1));
  const icons = (shop ? 40 : 0) + (account ? 40 : 0) + (shop ? 64 + textWidth(cart) * 0.95 : 0) + 12 + (shop ? COUNT : 0) + switcher + button; // search button, account, cart, gaps, the cart's count, the button
  const centered = layout === 'centered';
  const split = layout === 'split';
  // split's links stand in the window's middle; beside a button they may stand off it, rather than fold on a wide screen
  const beside = centered ? 0 : split && !button ? 2 * Math.max(logo, icons) : logo + icons;
  const md = 901 - 96 - (centered ? 0 : 54) - beside - nav; // what the links leave of the row at 901 px, the box not counted
  const lg = Math.floor(1200 - 96 - (centered ? 0 : split ? 64 : 88) - beside - nav); // and from 1200 px
  const least = centered || split || !shop ? 80 : 120;
  const spare = 80 - 16 * (n - 1);
  if (md >= least) return { fold: '', box: 240, nav };
  if (md >= spare) return { fold: 'hdr-tight-md', box: 240, nav };
  if (lg - 32 >= least) return { fold: 'uk-fold-lg', box: Math.min(lg - 32, 240), nav }; // 32 px to spare: the estimates run close for short Latin names
  if (lg >= spare) return { fold: 'uk-fold-lg hdr-tight-lg', box: 240, nav };
  return { fold: centered ? 'uk-fold-lg' : 'uk-fold-all', box: 240, nav };
}

// The logo (the theme settings' image, else the store's name) links home, at least min(96px, 30vw) wide (it gives way
// only on phones). An image's link is at most 240 px (its width as foldOf counts it). The store's name takes the width it
// needs, up to 440 px, and foldOf counts all of it, so a long name sends the menu behind its button rather than being
// cut (demo QA, 2026-11-14: "Wrackline Editio…" at 1280 px); where the row runs out (phones), it wraps to two balanced
// lines, then ends in an ellipsis. An image of known size (the upload's) keeps its shape in a box the
// page holds for it while it loads (its width and height attributes and aspect-ratio, its height from its width); one of
// unknown size is 40 px tall, or at most its set width wide, its box its own shape once loaded; either way it is
// contained (never stretched) at the box's left. The menu is the store's (Swell's menu editor): on one row while it fits, else behind the menu button
// (foldOf); the search box narrows at mid widths (and stops where the links need the room: foldOf) and hides under 900px
// (the search button then opens the search page).
// #main-content, after the header and before a failed action's notice (the page's ?notice=), is where the platform's
// skip link goes. The header stays stuck to the top of the window while the page scrolls, unless a theme's settings
// turn sticky_header off (site.theme_settings; without it, on). The platform wraps the section in its own element, as tall
// as the header, so that wrapper is what sticks (styles below; a header's own position: sticky can't leave it), and the
// skip link's target, inside it, scrolls the page to the top instead of sticking with it. Its ui-kit class
// uk-header-sticky (uk-header-sticky--centered for the taller centered layout) sets --uk-header-sticky, which anchors and
// other sticky pieces clear (ui-kit.css).
// layout centered: the logo in the middle of its row (search on the left, account and cart on the right), the menu on a
// row of its own under it from 1200 px, or from 901 px where the links fit on it; under that, where the menu folds behind
// its button, the button sits on the logo's row before the search button (the eval of 2026-12-21: alone on a second row on
// phones). One grid holds both rows: from there the left cell's box gives way (display: contents) so the menu takes the
// second row, the last two of five links or more opening their sub-menus toward its middle (past the window's edge
// otherwise). Its side cells are never narrower than their buttons: a long name wraps (two lines, then an ellipsis)
// rather than covering them.
// layout split: the logo on the left and the menu in the middle of the row where it fits (else the menu's button before
// the logo, as the left layout has it), the search button, account and cart on the right.
// over_hero yes: on the home page only, the header sits over the page's first section with no background or rule and
// light text (its own text color when set), and scrolls away with it; elsewhere it is as ever.
// It is placed from the top of the platform's wrapper (header-over makes the wrapper its containing block), which is where
// the header comes in the page: so under the header group's announcement bar when there is one (the bar stays in view,
// the header over the top of the first section below it) and at the top of the page without one. The editor's frames
// already place every section from its wrapper, so the canvas and the site agree.
// From 901 px wide the logo keeps its width and each link its one line: when the row runs short (a long cart label, a
// translated link), the search box narrows first, to 72 px.
// hdr-tight: the links take the width foldOf counted for them (::after), more where a wide font needs it, less where the
// row is full: they wrap then. A centered header's row of links never widens the columns above it (width: 0).
export const styles = `
&:has(.uk-header-sticky) { position: sticky; top: 0; z-index: 50; }
&:has(.header-over) { position: relative; }
&:has(.uk-header-sticky) [id="main-content"] { scroll-margin-top: 999999px; }
@media (min-width: 901px) { & { --hdr-logo-shrink: 0; } & .uk-menu-list > li > .uk-nav-link { white-space: nowrap; } }
& .hdr-over-action { --uk-color-accent-text: var(--uk-color-ink); }
& .hdr-split { grid-template-columns: auto minmax(0, 1fr) auto; }
& .hdr-split > .hdr-nav { justify-content: center; }
& .hdr-bar > a { justify-self: start; }
& .hdr-bar > .hdr-nav { order: -1; }
@media (min-width: 901px) { & .hdr-md > .hdr-nav { order: 0; } & .hdr-split.hdr-md { grid-template-columns: minmax(0, 1fr) minmax(0, auto) minmax(max-content, 1fr); } }
@media (min-width: 1200px) { & .hdr-lg > .hdr-nav { order: 0; } & .hdr-split.hdr-lg { grid-template-columns: minmax(0, 1fr) minmax(0, auto) minmax(max-content, 1fr); } }
& .hdr-start { display: flex; align-items: center; min-width: 0; }
& .hdr-centered > a { grid-area: 1 / 2; }
& .hdr-centered > .hdr-end { grid-area: 1 / 3; }
& .hdr-centered .uk-menu-list > li:nth-last-child(-n+2):nth-child(n+5) > .uk-nav-dropdown > .uk-nav-sub { inset-inline: auto 0; }
@media (min-width: 1200px) { & .hdr-centered > .hdr-start { display: contents; } & .hdr-start > form { grid-area: 1 / 1; margin-inline-start: -8px; } & .hdr-start > .hdr-nav { grid-area: 2 / 1 / 3 / -1; width: 0; min-width: 100%; justify-content: center; padding-bottom: var(--uk-space-3); } & .hdr-start .uk-menu-list { justify-content: center; } }
@media (min-width: 901px) { & .hdr-centered.hdr-md > .hdr-start { display: contents; } & .hdr-centered.hdr-md > .hdr-start > form { grid-area: 1 / 1; margin-inline-start: -8px; } & .hdr-centered.hdr-md > .hdr-start > .hdr-nav { grid-area: 2 / 1 / 3 / -1; width: 0; min-width: 100%; justify-content: center; padding-bottom: var(--uk-space-3); } }
@media (min-width: 901px) and (max-width: 1199px) { & .hdr-tight-md form > span { display: none; } & .hdr-tight-md > :last-child { flex-shrink: 0; } & .hdr-tight-md > .uk-menu-panel { flex: 0 1 auto; min-width: 0; } & .hdr-tight-md > .uk-menu-panel::after { content: ""; display: block; width: var(--hdr-links); } & .hdr-tight-md .uk-menu-list { justify-content: space-between; column-gap: 16px; } }
@media (min-width: 1200px) { & .hdr-tight-lg form > span { display: none; } & .hdr-tight-lg > :last-child { flex-shrink: 0; } & .hdr-tight-lg > .uk-menu-panel { flex: 0 1 auto; min-width: 0; } & .hdr-tight-lg > .uk-menu-panel::after { content: ""; display: block; width: var(--hdr-links); } & .hdr-tight-lg .uk-menu-list { justify-content: space-between; column-gap: 16px; } }
`;

export default function Header({ t, menu, site, blocks, layout, over_hero, localization, cart_link, load_bar, button_label, button_href, ...colours }: Props) {
  const name = site?.store.name ?? '';
  const logo = site?.brand.logo ?? null;
  const width = site?.brand.logo_width ?? null;
  // the store's CDN resizes: twice the shown width, for sharp screens; the upload's own size, when known, for its shape
  const mark = logo ? {
    src: logo.url.startsWith('https://cdn.swell.store/') && !logo.url.includes('?') ? `${logo.url}?width=${(width ?? 200) * 2}` : logo.url,
    alt: logo.alt || name || t('navigation.home') || 'Home',
    w: logo.width && logo.height ? (width ?? Math.round((40 * logo.width) / logo.height)) : undefined,
    h: logo.width && logo.height ? (width ? Math.round((width * logo.height) / logo.width) : 40) : undefined,
  } : null;
  // the site has nothing to sell yet: no search box or button, and no cart (contracts.ts SiteInfo.shop); nor an account
  // link, as an account has nothing in it there, but on a site whose customers sign in to see it (Store access), on one
  // that sells plans, where customers manage theirs (site.plans), and for a customer who is signed in
  const shop = site?.shop !== false;
  const account = site?.store.accounts !== 'disabled' && (shop || site?.plans === true || !!site?.store_access || site?.shopper?.signed_in === true);
  const label = typeof button_label === 'string' ? button_label.trim() : '';
  const action = { label, url: label ? safeUrl(button_href) : undefined };
  // the logo link's width as foldOf counts it: the logo's (its size, else its set width, else 240 px) or the store's
  // name, from 96 to 240 px; a logo's link is never wider (TD21 final check: one of unknown size would otherwise take
  // its image's natural width, past its set width)
  const room = mark ? Math.min(Math.max(mark.w ?? width ?? 240, 96), 240) : Math.min(Math.max(textWidth(name) * 1.7, 96), MAX_NAME_WIDTH);
  // the switcher as ui-kit shows it: the language and the currency's code and sign, with its icons and padding
  const languages = site?.languages ?? [];
  const currencies = site?.store.currencies ?? [];
  const switches = localization === 'show' && (languages.length > 1 || currencies.length > 1);
  const { fold, box, nav } = foldOf(menu, blocks.length, room, account, t('cart.title'), switches ? 80 + (languages.length > 1 ? textWidth((languages.find((l) => l.current)?.label ?? '').replace(/\s*\(.*\)$/, '')) : 0) + (currencies.length > 1 ? 72 : 0) : 0, layout, shop, action.url ? buttonWidth(label) : 0);
  const links = fold.includes('hdr-tight') ? `${nav}px` : undefined;
  const notice = site?.notice;
  const failed = !!t('errors.try_again') && (notice?.code === 'invalid' || notice?.code === 'unavailable');
  const over = over_hero === 'yes' && site?.page.kind === 'home';
  const sticky = !over && site?.theme_settings?.sticky_header !== false;
  const logoLink = mark || name ? (
    <a href="/" style={{ flex: '0 1 auto', minWidth: 'min(96px, 30vw)', textAlign: layout === 'centered' ? 'center' : undefined, maxWidth: mark ? room : `min(${MAX_NAME_WIDTH}px, 100%)`, overflow: 'hidden', textOverflow: mark ? 'ellipsis' : undefined, whiteSpace: mark ? 'nowrap' : undefined, display: mark ? undefined : '-webkit-box', WebkitBoxOrient: mark ? undefined : 'vertical', WebkitLineClamp: mark ? undefined : 2, lineHeight: mark ? undefined : 1.2, textWrap: mark ? undefined : 'balance', overflowWrap: mark ? undefined : 'anywhere', fontFamily: 'var(--uk-font-heading)', fontSize: 'clamp(21px, 5.4vw, 26px)', fontWeight: 700, letterSpacing: '.01em', color: 'var(--uk-color-heading)', textDecoration: 'none' }}>
      {mark ? (
        <img src={mark.src} alt={mark.alt} width={mark.w} height={mark.h} style={{ display: 'block', width: mark.w ?? 'auto', height: mark.w || width ? 'auto' : 40, maxWidth: !mark.w && width ? `min(${width}px, 100%)` : '100%', maxHeight: 'min(64px, 12vw)', aspectRatio: mark.w ? `${mark.w} / ${mark.h}` : undefined, objectFit: 'contain', objectPosition: 'calc(50% - 50% * var(--uk-dir, 1)) center', margin: layout === 'centered' ? '0 auto' : undefined }} />
      ) : name}
    </a>
  ) : null;
  const searchButton = (
    <button type="submit" aria-label={t('search.search') || 'Search'} style={{ display: 'inline-grid', placeItems: 'center', width: 'clamp(32px, 10vw, 40px)', height: 40, padding: 0, border: 0, borderRadius: 'var(--uk-radius-pill)', background: 'transparent', color: 'var(--uk-color-ink)', cursor: 'pointer' }}>
      <Icon name="search" size={20} />
    </button>
  );
  const switcher = localization === 'show' ? (
    <span className="uk-hide-sm"><LocalizationMenu site={site} align="end" labels={{ language: t('footer.language'), currency: t('footer.currency'), label: t('footer.localization') }} /></span>
  ) : null;
  const accountLink = account ? (
    <a href="/account" aria-label={t('account.title') || 'Account'} style={{ display: 'inline-grid', placeItems: 'center', width: 'clamp(32px, 10vw, 40px)', height: 40, borderRadius: 'var(--uk-radius-pill)', color: 'var(--uk-color-ink)' }}>
      <Icon name="user" size={20} />
    </a>
  ) : null;
  // the button, last in the row: beside a cart from 901 px wide only, where there is room for both (under that it ends the
  // menu: inMenu); without one on phones too, narrow enough there to leave the store's name its room (two lines of each).
  // Over the first section an outlined or text button takes the header's own text color, as the page's accent may not read
  // there; its underline (a text button's) stands close to the words, where the label's two lines don't cut it off
  // On a phone the label stays on one line when a short store name leaves it the room (beside the menu button and the account
  // link, 102 and 44 px with the gaps; the name's own place is never under 96); otherwise it gets what is left beside a name on two lines
  const beside = Math.ceil((mark ? room : Math.max(textWidth(name) * 1.35, 96)) + 102 + (account ? 44 : 0));
  const button = action.url ? (
    <a href={action.url} className={`uk-button uk-button--primary${shop ? ' uk-hide-sm' : ''}${over && !colours.accent_colour ? ' hdr-over-action' : ''}`} style={{ textUnderlineOffset: '2px', flex: 'none', width: 'max-content', maxWidth: `min(${BUTTON_MAX}px, max(46vw - 68px, 100vw - ${beside}px))`, minHeight: 40, marginInlineStart: 'clamp(0px, 2vw - 4px, 8px)', padding: '6px clamp(10px, 3.4vw - 2px, 18px)', lineHeight: 1.2, textAlign: 'center', whiteSpace: 'normal' }}>
      <span style={{ display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: 2, overflow: 'hidden', overflowWrap: 'anywhere', textWrap: 'balance' }}>{action.label}</span>
    </a>
  ) : null;
  const inMenu = button && shop ? [<li key="action" className="uk-only-sm"><a href={action.url} className="uk-button uk-button--primary uk-button--full">{action.label}</a></li>] : [];
  const extra = [...blocks.map((b) => <li key={b.key}>{b}</li>), ...inMenu];
  const after = (
    <>
      <span id="main-content" tabIndex={-1} />
      {failed ? (
        <Container>
          <div style={{ paddingTop: 'var(--uk-space-4)' }}>
            <Notice notice={notice} messages={{ invalid: t('errors.try_again')!, unavailable: t('errors.try_again')! }} />
          </div>
        </Container>
      ) : null}
    </>
  );
  // the header's own page-load bar (load_bar line: ui-kit PageLoadBar, a hairline at the window's top; theme-owned-ui.md
  // Phase 6a) in place of Wave's
  const bar = load_bar === 'line' ? <PageLoadBar /> : null;
  if (layout === 'centered' || layout === 'split' || over) {
    const centered = layout === 'centered';
    const split = layout === 'split';
    const unfolds = !nav || fold === 'uk-fold-all' ? '' : fold.startsWith('uk-') ? 'hdr-lg' : 'hdr-md'; // from where the links show (no menu: nowhere)
    return (
      <>
        {bar}
        <header className={over ? 'header-over' : sticky ? (centered ? 'uk-header-sticky uk-header-sticky--centered' : 'uk-header-sticky') : undefined} style={{ position: over ? 'absolute' : 'sticky', top: 0, insetInline: over ? 0 : undefined, zIndex: 50, background: over ? undefined : 'var(--uk-color-bg)', borderBottom: over ? undefined : '1px solid var(--uk-color-line)', ...sectionColours(over ? { ...colours, text_colour: colours.text_colour || '#ffffff' } : colours) }}>
          <Container>
            <div className={[centered ? 'hdr-centered' : nav ? 'hdr-bar' : '', split ? 'hdr-split' : '', unfolds].filter(Boolean).join(' ') || undefined} style={{ display: 'grid', gridTemplateColumns: split ? undefined : centered ? 'minmax(max-content, 1fr) auto minmax(max-content, 1fr)' : 'auto minmax(0, 1fr) auto', gridTemplateRows: centered ? 'minmax(76px, auto)' : undefined, alignItems: 'center', gap: centered ? '0 clamp(8px, 3vw, 32px)' : 'clamp(8px, 3vw, 32px)', minHeight: 76 }}>
              {centered ? (
                <div className="hdr-start">
                  <div className={fold ? `${fold} hdr-nav` : 'hdr-nav'} style={{ display: nav || inMenu.length ? 'flex' : 'none', alignItems: 'center', '--hdr-links': links }}>
                    <NavMenu menu={menu} label={t('navigation.menu')}>{extra}</NavMenu>
                  </div>
                  {shop ? <form action="/search" role="search" aria-label={t('search.search') || 'Search'} style={{ display: 'flex', alignItems: 'center' }}>{searchButton}</form> : null}
                </div>
              ) : logoLink}
              {centered ? logoLink : <div className={fold ? `${fold} hdr-nav` : 'hdr-nav'} style={{ display: 'flex', alignItems: 'center', minWidth: 0, '--hdr-links': links }}><NavMenu menu={menu} label={t('navigation.menu')}>{extra}</NavMenu></div>}
              <div className={centered ? 'hdr-end' : undefined} style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 4 }}>
                {centered || !shop ? null : <form action="/search" role="search" aria-label={t('search.search') || 'Search'} style={{ display: 'flex', alignItems: 'center' }}>{searchButton}</form>}
                {switcher}
                {accountLink}
                {shop ? <CartLink label={t('cart.title')} opens={cart_link === 'drawer' ? 'drawer' : undefined} /> : null}
                {button}
              </div>
            </div>
          </Container>
        </header>
        {after}
      </>
    );
  }
  return (
    <>
      {bar}
      <header className={sticky ? 'uk-header-sticky' : undefined} style={{ position: 'sticky', top: 0, zIndex: 50, background: 'var(--uk-color-bg)', borderBottom: '1px solid var(--uk-color-line)', ...sectionColours(colours) }}>
        <Container>
          <div className={fold || undefined} style={{ display: 'flex', alignItems: 'center', gap: 'clamp(8px, 3vw, 44px)', minHeight: 76, '--hdr-links': links }}>
            {mark || name ? (
              <a href="/" style={{ flex: '0 var(--hdr-logo-shrink, 1) auto', minWidth: 'min(96px, 30vw)', maxWidth: mark ? room : `min(${MAX_NAME_WIDTH}px, 100%)`, overflow: 'hidden', textOverflow: mark ? 'ellipsis' : undefined, whiteSpace: mark ? 'nowrap' : undefined, display: mark ? undefined : '-webkit-box', WebkitBoxOrient: mark ? undefined : 'vertical', WebkitLineClamp: mark ? undefined : 2, lineHeight: mark ? undefined : 1.2, textWrap: mark ? undefined : 'balance', overflowWrap: mark ? undefined : 'anywhere', fontFamily: 'var(--uk-font-heading)', fontSize: 'clamp(21px, 5.4vw, 26px)', fontWeight: 700, letterSpacing: '.01em', color: 'var(--uk-color-heading)', textDecoration: 'none' }}>
                {mark ? (
                  <img src={mark.src} alt={mark.alt} width={mark.w} height={mark.h} style={{ display: 'block', width: mark.w ?? 'auto', height: mark.w || width ? 'auto' : 40, maxWidth: !mark.w && width ? `min(${width}px, 100%)` : '100%', maxHeight: 'min(64px, 12vw)', aspectRatio: mark.w ? `${mark.w} / ${mark.h}` : undefined, objectFit: 'contain', objectPosition: 'calc(50% - 50% * var(--uk-dir, 1)) center' }} />
                ) : name}
              </a>
            ) : null}
            <NavMenu menu={menu} label={t('navigation.menu')}>{extra}</NavMenu>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginInlineStart: 'auto' }}>
              {shop ? <form action="/search" role="search" aria-label={t('search.search') || 'Search'} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <span className="uk-hide-sm" style={{ flex: `0 1 clamp(120px, 14vw, ${box}px)`, minWidth: 72 }}>
                  <input className="uk-input" type="search" name="q" aria-label={t('search.search') || 'Search'} placeholder={t('search.search')} data-site-suggest="" style={{ width: '100%', minHeight: 40, padding: '0 16px', borderRadius: 'var(--uk-radius-pill)' }} />
                </span>
                <button type="submit" aria-label={t('search.search') || 'Search'} style={{ display: 'inline-grid', placeItems: 'center', width: 'clamp(32px, 10vw, 40px)', height: 40, padding: 0, border: 0, borderRadius: 'var(--uk-radius-pill)', background: 'transparent', color: 'var(--uk-color-ink)', cursor: 'pointer' }}>
                  <Icon name="search" size={20} />
                </button>
              </form> : null}
              {switcher}
              {account ? (
                <a href="/account" aria-label={t('account.title') || 'Account'} style={{ display: 'inline-grid', placeItems: 'center', width: 'clamp(32px, 10vw, 40px)', height: 40, borderRadius: 'var(--uk-radius-pill)', color: 'var(--uk-color-ink)' }}>
                  <Icon name="user" size={20} />
                </a>
              ) : null}
              {shop ? <CartLink label={t('cart.title')} opens={cart_link === 'drawer' ? 'drawer' : undefined} /> : null}
              {button}
            </div>
          </div>
        </Container>
      </header>
      <span id="main-content" tabIndex={-1} />
      {failed ? (
        <Container>
          <div style={{ paddingTop: 'var(--uk-space-4)' }}>
            <Notice notice={notice} messages={{ invalid: t('errors.try_again')!, unavailable: t('errors.try_again')! }} />
          </div>
        </Container>
      ) : null}
    </>
  );
}
