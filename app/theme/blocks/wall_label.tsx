import type { SectionContext, SiteInfo, Translate } from 'ui-kit';
import { Icon, sectionProduct } from 'ui-kit';

// A work's block: its wall label under the title. The attributes the merchant names in order (Year, Medium,
// Dimensions), each on a line of its own, the size's line also in the other unit (inches beside centimeters and back)
// unless the theme's "Size on the wall label" setting says as written; the edition, from the attribute the theme's
// "Attribute that holds the edition size" setting names ("12 of 50 left" with a bar when Swell's count is known,
// "Edition of 50", "Unique work" for an edition of one, or the attribute's own words; none once the work has sold, when
// the Sold notice says it); and ticks for facts the merchant names as attributes (Signed, Certificate: the attribute's
// name when its value is yes, else its value; none whose value is no). Nothing when the work has none of them.
export const schema = {
  label: 'Wall label',
  icon: 'list',
  fields: [
    { id: 'details', type: 'text', label: 'Attributes on the wall label, in order', help: 'Separate names with commas.', default: 'Year, Medium, Dimensions', fill: true },
    { id: 'dimensions', type: 'text', label: 'Attribute that holds the size', help: 'For example, 50 × 70 cm.', default: 'Dimensions', fill: true },
    { id: 'facts', type: 'text', label: 'Attributes shown as ticked facts', help: 'Separate names with commas.', default: 'Signed, Certificate', fill: true },
  ],
} as const;

type Props = { t: Translate; site?: SiteInfo; section?: SectionContext; details?: string; dimensions?: string; facts?: string };

const namesOf = (v?: string) => String(v ?? '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
const YES = /^(yes|true|y|included|signed)$/i;
const NO = /^(no|false|n|none|-)$/i;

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

export default function WallLabel({ t, site, section, details, dimensions, facts }: Props) {
  const item = sectionProduct(section);
  if (!item) return null;
  const locale = site?.locale || 'en-US';
  const inches = site?.store.country === 'US';
  const number = (n: number) => {
    try {
      return new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(n);
    } catch {
      return String(Math.round(n * 10) / 10);
    }
  };
  const attrOf = (name: string) => (item.attributes ?? []).find((x) => x && x.values.length && (x.name.trim().toLowerCase() === name || x.id.toLowerCase() === name))?.values.join(', ') ?? '';
  const dimName = namesOf(dimensions)[0] ?? '';
  const lines = namesOf(details).flatMap((name) => {
    const value = attrOf(name);
    if (!value) return [];
    if (name !== dimName || site?.theme_settings?.size_units === 'as_written') return [[value]];
    const size = sizeOf(value, inches);
    if (!size) return [[value]];
    const other = size.unit === 'cm'
      ? t('artwork.size_in', { width: number(size.w / 2.54), height: number(size.h / 2.54) })
      : t('artwork.size_cm', { width: number(size.w), height: number(size.h) });
    return [other ? [value, other] : [value]];
  });
  // the edition (none once the work has sold)
  const sold = !!item.price && !item.available;
  const setting = site?.theme_settings?.edition_attribute;
  const name = String(typeof setting === 'string' ? setting : 'Edition size').split(',')[0].trim().toLowerCase();
  const raw = name ? (item.attributes ?? []).find((x) => x && x.values.length && (x.name.trim().toLowerCase() === name || x.id.toLowerCase() === name))?.values.join(', ') ?? '' : '';
  let text = raw;
  let left: number | null = null;
  const digits = /^\D*(\d[\d,. ]*)/.exec(raw);
  const size = digits ? Number.parseInt(digits[1].replace(/\D/g, ''), 10) : NaN;
  if (Number.isFinite(size) && size >= 1) {
    const count = (item as unknown as { stock_count?: unknown }).stock_count;
    if (size === 1) text = t('artwork.unique') || raw;
    else if (typeof count === 'number' && Number.isFinite(count) && count >= 0 && item.available) {
      const n = Math.min(Math.floor(count), size);
      text = t('artwork.edition_left', { count: n, size }) || raw;
      left = n / size;
    } else text = /^\s*\d[\d,. ]*\s*$/.test(raw) ? t('artwork.edition_of', { size }) || raw : raw;
  }
  const edition = sold || !raw ? '' : text;
  // the ticked facts
  const list = String(facts ?? '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean).flatMap((name) => {
    const a = (item.attributes ?? []).find((x) => x && x.values.length && (x.name.trim().toLowerCase() === name || x.id.toLowerCase() === name));
    if (!a) return [];
    const value = a.values.join(', ');
    return NO.test(value.trim()) ? [] : [YES.test(value.trim()) ? a.name : value];
  });
  if (!lines.length && !edition && !list.length) return null;
  return (
    <div style={{ display: 'grid', gap: 'var(--uk-space-2)' }}>
      {lines.length ? (
        <p style={{ display: 'grid', gap: 2, margin: 'var(--uk-space-2) 0 0', fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)' }}>
          {/* each in <bdi>: "50 × 70 cm" keeps its order on a page read right to left */}
          {lines.map(([x, other], i) => <span key={i}>{i ? <span className="uk-visually-hidden">, </span> : null}<bdi>{x}</bdi>{other ? <> · <bdi>{other}</bdi></> : null}</span>)}
        </p>
      ) : null}
      {edition ? (
        <div style={{ display: 'grid', gap: 6, marginTop: 'var(--uk-space-3)', padding: 'var(--uk-space-3) 0', borderTop: '1px solid var(--uk-color-line)', borderBottom: '1px solid var(--uk-color-line)', fontSize: 'var(--uk-text-sm)', fontVariantNumeric: 'tabular-nums' }}>
          <p style={{ margin: 0 }}>{edition}</p>
          {left !== null ? (
            <span aria-hidden="true" style={{ display: 'block', height: 3, background: 'var(--uk-color-line)' }}>
              <span style={{ display: 'block', height: '100%', width: `${Math.max(2, Math.round(left * 100))}%`, background: 'var(--uk-color-ink)' }} />
            </span>
          ) : null}
        </div>
      ) : null}
      {list.length ? (
        <ul style={{ display: 'grid', gap: 6, margin: 'var(--uk-space-2) 0 0', padding: 0, listStyle: 'none', fontSize: 'var(--uk-text-sm)' }}>
          {list.map((f, i) => <li key={i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}><Icon name="check" size={16} />{f}</li>)}
        </ul>
      ) : null}
    </div>
  );
}
