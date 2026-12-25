import type { ReactNode } from 'react';
import type { ImageData, ProductData, SiteInfo, Translate } from 'ui-kit';
import { CardRating, Container, Icon, Image, Price, QuickAdd, sectionColours } from 'ui-kit';

// One work hung large on a quiet wall, with its wall label beside it: the artist, the title, its rating (only from a
// reviews app), the attributes the merchant picks, the edition and the price, and a link to the work. A new store shows
// its first work (the store's own order), so the home page opens finished; the merchant can pick another, or hang a
// photo (an installation view) in its place. The work's page holds the full buying choices. The artist and edition
// attributes are the theme's own settings (site.theme_settings), shared with the cards and the work's page.
export const schema = {
  label: 'Featured work',
  fields: [
    { id: 'product', type: 'product', label: 'Work', default: 'first' },
    { id: 'image', type: 'image', label: 'A photo in place of the work\'s own', help: 'For example, an installation view.' },
    { id: 'eyebrow', type: 'text', label: 'Eyebrow', default: 'Featured work' },
    { id: 'heading', type: 'text', label: 'Heading', help: 'Leave empty to use the work\'s title.' },
    { id: 'text', type: 'textarea', label: 'Text' },
    { id: 'link_label', type: 'text', label: 'Link label', default: 'View the work' },
    { id: 'layout', type: 'select', label: 'Work side', options: ['left', 'right'], default: 'left' },
    { id: 'wall', type: 'select', label: 'Wall behind the work', options: ['muted', 'page'], default: 'muted' },
    { id: 'details', type: 'text', label: 'Attributes on the label, in order', help: 'Separate names with commas.', default: 'Year, Medium, Dimensions', fill: true },
    { id: 'show_price', type: 'select', label: 'Price', options: ['show', 'hide'], default: 'show' },
    { id: 'quick_add', type: 'select', label: 'Add button', help: 'Only for a work with nothing to choose.', options: ['hide', 'show'], default: 'hide' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Props = {
  t: Translate; site?: SiteInfo;
  product?: ProductData | null; image?: { url: string; alt?: string; width?: number; height?: number } | null;
  eyebrow?: string; heading?: string; text?: string; link_label?: string; layout?: string; wall?: string;
  details?: string; show_price?: string; quick_add?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};

const namesOf = (v?: string) => String(v ?? '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
function attrOf(p: ProductData, name: string): string {
  const a = (p.attributes ?? []).find((x) => x && (x.name.trim().toLowerCase() === name || x.id.toLowerCase() === name));
  return a && a.values.length ? a.values.join(', ') : '';
}
// "12 of 50 left" (Swell's count, when known), "Edition of 50", "Unique work", or the attribute's own words.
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

// The label's main heading: the page's h1 on the home page (this section opens it), else an h2.
function Title({ top, className, children }: { top: boolean; className: string; children?: ReactNode }) {
  return top ? <h1 className={className}>{children}</h1> : <h2 className={className}>{children}</h2>;
}

export default function FeaturedWork(p: Props) {
  const { t } = p;
  const work = p.product && typeof p.product === 'object' && typeof p.product.id === 'string' ? p.product : null;
  const photo: ImageData | null = p.image && typeof p.image === 'object' && p.image.url
    ? { url: p.image.url, alt: p.image.alt ?? '', width: p.image.width, height: p.image.height } : null;
  const shown = photo ?? work?.image ?? null;
  if (!work && !photo) return null;
  const ratio = shown && shown.width && shown.height ? shown.width / shown.height : 0.8;
  // the theme's settings (every one, defaults filled in); a value of the wrong kind, or none, is the schema's default
  const ts = p.site?.theme_settings ?? {};
  const artistAttr = typeof ts.artist_attribute === 'string' ? ts.artist_attribute : 'Artist';
  const editionAttr = typeof ts.edition_attribute === 'string' ? ts.edition_attribute : 'Edition size';
  const artist = work && namesOf(artistAttr)[0] ? attrOf(work, namesOf(artistAttr)[0]) : '';
  const meta = work ? namesOf(p.details).map((d) => attrOf(work, d)).filter(Boolean) : [];
  const edition = work ? editionText(work, editionAttr, t) : '';
  const sold = !!work && !!work.price && !work.available;
  const top = p.site?.page.kind === 'home';
  const paragraphs = String(p.text ?? '').split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);
  const right = p.layout === 'right';
  return (
    <section className={`fw${right ? ' fw--right' : ''}${p.wall === 'page' ? ' fw--page' : ''}`} style={{ '--fw-ar': ratio.toFixed(4), ...sectionColours(p) }}>
      <Container>
        <div className="fw-grid">
          <div className="fw-wall">
            {work ? (
              <a className="fw-hang" href={work.url} tabIndex={-1} aria-hidden="true">
                {shown ? <Image image={shown} alt="" sizes="(max-width: 899px) calc(100vw - 48px), (max-width: 1200px) calc(49.9vw - 48px), 552px" priority /> : <span className="fw-empty"><Icon name="sparkle" size={40} /></span>}
              </a>
            ) : (
              <div className="fw-hang">{shown ? <Image image={shown} sizes="(max-width: 899px) calc(100vw - 48px), (max-width: 1200px) calc(49.9vw - 48px), 552px" priority /> : null}</div>
            )}
          </div>
          <div className="fw-label">
            {p.eyebrow ? <p className="fw-eyebrow">{p.eyebrow}</p> : null}
            {p.heading ? <Title top={top} className="fw-title">{p.heading}</Title> : null}
            {artist ? <p className="fw-artist">{artist}</p> : null}
            {work ? (
              p.heading
                ? <p className="fw-work"><a href={work.url}>{work.name}</a></p>
                : <Title top={top} className="fw-title fw-title--work"><a href={work.url}>{work.name}</a></Title>
            ) : null}
            <CardRating rating={work?.rating} label={(average, count) => t('product.rated', { average, count })} />
            {meta.length ? <p className="fw-meta">{meta.map((m, i) => <span key={i}>{i ? <span className="uk-visually-hidden">, </span> : null}<bdi>{m}</bdi></span>)}</p> : null}
            {edition ? <p className="fw-edition">{edition}</p> : null}
            {paragraphs.map((x, i) => <p key={i} className="fw-text">{x}</p>)}
            {work && (p.show_price !== 'hide' || sold) ? (
              <p className="fw-price">
                {sold ? <span className="fw-sold"><i className="fw-dot" aria-hidden="true" />{t('artwork.sold') || t('product.sold_out')}</span> : <Price price={work.price} compare={work.compare_at} labels={{ was: t('product.was'), now: t('product.now') }} />}
              </p>
            ) : null}
            {work && (p.link_label || p.quick_add === 'show') ? (
              <div className="fw-actions">
                {p.link_label ? <a className="uk-button uk-button--primary" href={work.url}>{p.link_label}<span className="uk-visually-hidden">{`, ${work.name}`}</span></a> : null}
                {p.quick_add === 'show' && !sold ? <QuickAdd product={work} labels={{ add: t('product.add_to_cart'), choose: '' }} /> : null}
              </div>
            ) : null}
          </div>
        </div>
      </Container>
    </section>
  );
}

export const styles = `
& .fw { padding: var(--uk-space-6) 0 var(--uk-section-sm); }
& .fw-grid { display: grid; grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr); gap: clamp(32px, 6vw, 96px); align-items: center; }
& .fw--right .fw-wall { order: 2; }
& .fw--right .fw-grid { grid-template-columns: minmax(0, 1fr) minmax(0, 1.55fr); }
& .fw-wall { display: grid; place-items: center; min-height: min(78vh, 760px); padding: clamp(28px, 6vw, 88px); background: var(--uk-color-muted-bg); }
& .fw--page .fw-wall { background: transparent; padding-left: 0; padding-right: 0; }
& .fw-hang { display: block; width: min(100%, calc((min(78vh, 760px) - 2 * clamp(28px, 6vw, 88px)) * var(--fw-ar))); aspect-ratio: var(--fw-ar); }
& .fw-hang > .uk-image { width: 100%; height: 100%; object-fit: contain; background: transparent; filter: drop-shadow(0 14px 22px color-mix(in srgb, var(--uk-color-ink) 18%, transparent)); }
& .fw-empty { display: grid; place-items: center; width: 100%; height: 100%; background: var(--uk-color-tile); color: var(--uk-color-text-subtle); }
& .fw-label > * { overflow-wrap: anywhere; }
& .fw-label { display: grid; justify-items: start; gap: var(--uk-space-2); max-width: 30rem; }
& .fw-eyebrow { margin: 0 0 var(--uk-space-3); font-size: 12px; font-weight: 600; letter-spacing: .16em; text-transform: uppercase; color: var(--uk-color-text-muted); }
& .fw-artist { margin: 0; font-size: var(--uk-text-md); font-weight: 600; color: var(--uk-color-ink); }
& .fw-title { margin: 0; font-family: var(--uk-font-heading); font-size: var(--uk-heading-xl); font-weight: 400; line-height: 1.05; letter-spacing: -.015em; color: var(--uk-color-heading); text-wrap: balance; }
& .fw-title--work { font-style: italic; }
& .fw-work { margin: 0; font-family: var(--uk-font-heading); font-size: var(--uk-heading-sm); font-style: italic; line-height: 1.25; color: var(--uk-color-heading); }
& .fw-title a, & .fw-work a { color: inherit; text-decoration: none; }
& .fw-title a:hover, & .fw-work a:hover { text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: .12em; }
& .uk-card-rating { display: flex; align-items: center; gap: 8px; margin: 0; font-size: var(--uk-text-sm); color: var(--uk-color-text-muted); line-height: inherit; }
& .uk-card-rating .uk-stars { gap: 2px; color: var(--uk-color-highlight); }
& .uk-card-rating .uk-stars > svg { stroke: none; }
& .uk-card-rating .uk-stars > svg[fill="none"] { display: none; }
& .fw-meta { display: grid; gap: 2px; margin: var(--uk-space-2) 0 0; font-size: var(--uk-text-sm); color: var(--uk-color-text-muted); }
& .fw-edition { margin: var(--uk-space-1) 0 0; font-size: var(--uk-text-sm); color: var(--uk-color-ink); }
& .fw-text { margin: var(--uk-space-3) 0 0; color: var(--uk-color-text-muted); }
& .fw-price { margin: var(--uk-space-4) 0 0; font-size: var(--uk-text-lg); font-variant-numeric: tabular-nums; }
& .fw-price .uk-price { font-weight: 400; }
& .fw-sold { display: inline-flex; align-items: center; gap: 8px; }
& .fw-dot { display: inline-block; width: 10px; height: 10px; border-radius: 50%; background: var(--uk-color-highlight); }
& .fw-actions { display: flex; flex-wrap: wrap; gap: var(--uk-space-3); margin-top: var(--uk-space-5); }
@media (prefers-reduced-motion: no-preference) {
  & .fw-hang > .uk-image { transition: transform .6s cubic-bezier(.2, .7, .2, 1); }
  & .fw-hang:hover > .uk-image { transform: scale(1.012); }
}
@media (max-width: 899px) {
  & .fw { padding-top: 0; }
  & .fw--page { padding-top: var(--uk-space-5); }
  & .fw-grid, & .fw--right .fw-grid { grid-template-columns: minmax(0, 1fr); gap: var(--uk-space-6); }
  & .fw--right .fw-wall { order: 0; }
  & .fw-wall { min-height: 0; margin: 0 calc(-1 * var(--uk-gutter)); padding: var(--uk-space-7) var(--uk-gutter); }
  & .fw--page .fw-wall { margin: 0; padding: 0; }
  & .fw-hang { width: min(100%, calc(62vh * var(--fw-ar))); }
  & .fw-title { font-size: var(--uk-heading-lg); }
}
`;
