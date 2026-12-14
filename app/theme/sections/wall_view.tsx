import { useId } from 'react';
import type { ImageData, Money, ProductData, SiteInfo, Translate } from 'ui-kit';
import { Container, Eyebrow, Heading, Image, sectionColours } from 'ui-kit';

// The work at its true size on a wall, so a shopper sees how big it really is. The sizes come from the store: the
// work's size option ("A2 (42 × 59.4 cm)", "16 x 20 in", "A3") or, without one, its size attribute. Each size can be
// chosen beside the wall (radio buttons, no script), drawn to scale against the others with its price. The wall is the
// merchant's room photo (with how wide that wall is and where a work hangs on it), else a drawn wall with a person for
// scale. Nothing for a work without a photo or a size, or for an object (three measurements).
const STEPS = ['5', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55', '60', '65', '70', '75', '80', '85', '90', '95'];
export const schema = {
  label: 'Wall view',
  fields: [
    { id: 'product', type: 'product', label: 'Work', default: 'current' },
    { id: 'eyebrow', type: 'text', label: 'Eyebrow' },
    { id: 'heading', type: 'text', label: 'Heading', default: 'On the wall' },
    { id: 'text', type: 'textarea', label: 'Text' },
    { id: 'room', type: 'image', label: 'Room photo', help: 'Use a photo with the wall facing the camera. Leave empty for a drawn wall.' },
    { id: 'wall_width', type: 'text', label: 'How wide that wall is, in cm', default: '300', fill: true },
    { id: 'spot_x', type: 'select', label: 'Where a work hangs, across the photo', help: 'In percent.', options: STEPS, default: '50', fill: true },
    { id: 'spot_y', type: 'select', label: 'Where a work hangs, down the photo', help: 'In percent.', options: STEPS, default: '40', fill: true },
    { id: 'size_option', type: 'text', label: 'Option that holds the sizes', default: 'Size', fill: true },
    { id: 'dimensions', type: 'text', label: 'Attribute that holds the size, without a size option', default: 'Dimensions', fill: true },
    { id: 'frame', type: 'select', label: 'Frame drawn around the work', options: ['thin', 'mat', 'none'], default: 'thin' },
    { id: 'tone', type: 'select', label: 'Background', options: ['muted', 'page'], default: 'muted' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Props = {
  t: Translate; site?: SiteInfo; product?: ProductData | null;
  eyebrow?: string; heading?: string; text?: string; room?: { url: string; alt?: string; width?: number; height?: number } | null;
  wall_width?: string; spot_x?: string; spot_y?: string; size_option?: string; dimensions?: string; frame?: string; tone?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};

// sized: the name says the size itself ("16 x 20 in"), so it isn't said twice
type Size = { name: string; w: number; h: number; unit: 'cm' | 'in'; sized: boolean; price: Money | null; from: boolean };
const PAPER: Record<string, [number, number]> = { a0: [84.1, 118.9], a1: [59.4, 84.1], a2: [42, 59.4], a3: [29.7, 42], a4: [21, 29.7], a5: [14.8, 21] };
const THREE_D = /\d\s*(?:cm|mm|in|"|″)?\s*[x×]\s*\d+(?:[.,]\d+)?\s*(?:cm|mm|in|"|″)?\s*[x×]\s*\d/i;
// A size in centimeters from words like "50 × 70 cm", "16 x 20 in", "297 x 420 mm" or "A3"; null when it holds none.
function sizeOf(text: string, inches: boolean): { w: number; h: number; unit: 'cm' | 'in' } | null {
  const s = text.toLowerCase().replace(/(\d),(\d)/g, '$1.$2');
  const m = /(\d+(?:\.\d+)?)\s*(cm|mm|in|inch|inches|"|″)?\s*[x×]\s*(\d+(?:\.\d+)?)\s*(cm|mm|in|inch|inches|"|″)?/.exec(s);
  if (m) {
    const u = m[4] || m[2] || (inches ? 'in' : 'cm');
    const k = u === 'mm' ? 0.1 : u === 'cm' ? 1 : 2.54;
    const w = Number.parseFloat(m[1]) * k;
    const h = Number.parseFloat(m[3]) * k;
    return w > 0 && h > 0 && w < 2000 && h < 2000 ? { w, h, unit: k === 2.54 ? 'in' : 'cm' } : null;
  }
  const a = /\ba([0-5])\b/.exec(s);
  const key = a ? `a${a[1]}` : '';
  const paper = key ? PAPER[key] : undefined;
  return paper ? { w: paper[0], h: paper[1], unit: 'cm' } : null;
}
const pct = (n: number) => `${Math.round(n * 1000) / 10}%`;
const PERSON_W = 46; // cm, the drawn person's width (170 cm tall)
const GAP = 40; // cm between the person and the work

// A person drawn for scale: 170 cm tall, 46 cm wide.
function Person({ label }: { label: string }) {
  return (
    <svg className="wv-person" viewBox="0 0 46 170" role="img" aria-label={label || undefined} aria-hidden={label ? undefined : 'true'}>
      <circle cx="23" cy="12" r="10.5" />
      <path d="M8 30 Q23 22 38 30 L42 92 Q40 96 36 95 L35 168 Q33 170 30 170 L26 170 L23 108 L20 170 L16 170 Q13 170 11 168 L10 95 Q6 96 4 92 Z" />
    </svg>
  );
}

export default function WallView(p: Props) {
  const { t } = p;
  const uid = useId();
  const work = p.product && typeof p.product === 'object' && typeof p.product.id === 'string' ? p.product : null;
  if (!work || !work.image) return null;
  const site = p.site;
  const locale = site?.locale || 'en-US';
  const inches = site?.store.country === 'US';
  const want = String(p.size_option ?? '').trim().toLowerCase();
  const options = (work.options ?? []).filter((o) => o && o.input === 'choice');
  const option = options.find((o) => o.name.trim().toLowerCase() === want) ?? options.find((o) => (o.choices ?? []).some((c) => sizeOf(c.name, inches)));
  const variants = Array.isArray(work.variants) ? work.variants : [];
  let sizes: Size[] = (option?.choices ?? []).flatMap((c) => {
    if (THREE_D.test(c.name)) return [];
    const s = sizeOf(c.name, inches);
    if (!s) return [];
    const prices = variants.filter((v) => v.option_ids.includes(c.id) && v.price).map((v) => v.price as Money);
    const low = prices.reduce<Money | null>((a, m) => (!a || m.amount < a.amount ? m : a), null);
    const name = c.name.replace(/\s*\(.*\)\s*$/, '') || c.name;
    return [{ name, ...s, sized: /\d\s*[x×]\s*\d/i.test(name), price: low, from: new Set(prices.map((m) => m.amount)).size > 1 }];
  });
  let selected = option ? Math.max(0, (option.choices ?? []).filter((c) => !THREE_D.test(c.name) && sizeOf(c.name, inches)).findIndex((c) => c.selected)) : 0;
  if (!sizes.length) {
    const want2 = String(p.dimensions ?? '').trim().toLowerCase();
    const attr = (work.attributes ?? []).find((a) => a && a.values.length && (a.name.trim().toLowerCase() === want2 || a.id.toLowerCase() === want2));
    const text = attr ? attr.values.join(', ') : '';
    const s = text && !THREE_D.test(text) ? sizeOf(text, inches) : null;
    if (s) sizes = [{ name: '', ...s, sized: false, price: null, from: false }];
    selected = 0;
  }
  if (!sizes.length) return null;
  // a size is given short side first ("A3 (29.7 × 42 cm)"): turn it the way the work's photo is (a landscape work
  // hangs landscape)
  const shape = work.image.width && work.image.height ? work.image.width / work.image.height : 1;
  sizes = sizes.map((s) => ((shape > 1.05 && s.w < s.h) || (shape < 0.95 && s.w > s.h) ? { ...s, w: s.h, h: s.w } : s));
  const sizes8 = sizes.slice(0, 8);
  if (selected >= sizes8.length) selected = 0;
  const number = (n: number) => {
    try {
      return new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(n);
    } catch {
      return String(Math.round(n * 10) / 10);
    }
  };
  const unitText = (n: number, unit: 'meter' | 'centimeter' | 'inch') => {
    try {
      return new Intl.NumberFormat(locale, { style: 'unit', unit, unitDisplay: 'short', maximumFractionDigits: 1 }).format(n);
    } catch {
      return `${number(n)} ${unit === 'inch' ? 'in' : unit === 'meter' ? 'm' : 'cm'}`;
    }
  };
  const dims = (s: Size) => (s.unit === 'in'
    ? t('artwork.size_in', { width: number(s.w / 2.54), height: number(s.h / 2.54) })
    : t('artwork.size_cm', { width: number(s.w), height: number(s.h) }));
  // the wall, in centimeters: the merchant's photo's width, else a drawn wall wide and tall enough for the largest size
  const photo: ImageData | null = p.room && typeof p.room === 'object' && p.room.url ? { url: p.room.url, alt: p.room.alt ?? '', width: p.room.width, height: p.room.height } : null;
  const given = Number.parseFloat(String(p.wall_width ?? '').replace(',', '.'));
  const widest = Math.max(...sizes8.map((s) => s.w));
  const tallest = Math.max(...sizes8.map((s) => s.h));
  const wallW = photo ? (Number.isFinite(given) && given > 20 ? given : 300) : Math.max(Number.isFinite(given) && given > 20 ? given : 300, widest * 1.7, widest + 2 * (PERSON_W + GAP + 10));
  const centre = (h: number) => Math.max(150, 80 + h / 2); // the work's middle above the floor (cm): eye level, clear of furniture
  const wallH = photo ? 0 : Math.max(wallW / 1.6, centre(tallest) + tallest / 2 + 20, 200);
  const ratio = photo && photo.width && photo.height ? photo.width / photo.height : wallW / wallH;
  const sx = Number.parseFloat(p.spot_x ?? '50') / 100;
  const sy = Number.parseFloat(p.spot_y ?? '40') / 100;
  const place = (s: Size) => (photo
    ? { left: pct(sx - s.w / wallW / 2), top: pct(sy - (s.h / wallW) * ratio / 2), width: pct(s.w / wallW) }
    : { left: pct(0.5 - s.w / wallW / 2), top: pct(1 - (centre(s.h) + s.h / 2) / wallH), width: pct(s.w / wallW) });
  // the person stands a little to the left of the widest size
  const personLeft = (wallW / 2 - widest / 2 - GAP - PERSON_W) / wallW;
  const wallText = inches ? unitText(Math.round(wallW / 2.54), 'inch') : wallW >= 100 ? unitText(Math.round(wallW / 10) / 10, 'meter') : unitText(Math.round(wallW), 'centimeter');
  const biggest = Math.max(widest, tallest);
  const paragraphs = String(p.text ?? '').split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);
  const frame = p.frame === 'mat' || p.frame === 'none' ? p.frame : 'thin';
  return (
    <section className={`wv${p.tone === 'page' ? '' : ' wv--muted'}`} style={{ ...sectionColours(p) }}>
      <Container>
        <div className="wv-grid">
          <div className="wv-text">
            {p.eyebrow ? <Eyebrow>{p.eyebrow}</Eyebrow> : null}
            {p.heading ? <Heading size="md">{p.heading}</Heading> : null}
            {paragraphs.map((x, i) => <p key={i} className="wv-para">{x}</p>)}
            {sizes8.length > 1 ? (
              <fieldset className="wv-sizes">
                <legend className="uk-visually-hidden">{t('wall_view.sizes')}</legend>
                {sizes8.map((s, i) => (
                  <label key={i} className="wv-size">
                    <input className="wv-pick" type="radio" name={`${uid}-size`} defaultChecked={i === selected} />
                    <span className="wv-chip">
                      <span className="wv-shape" aria-hidden="true"><i style={{ width: pct(s.w / biggest), height: pct(s.h / biggest) }}><Image image={work.image} alt="" sizes="56px" /></i></span>
                      <span className="wv-size-name">{s.name && !s.sized ? s.name : dims(s)}</span>
                      {s.name && !s.sized ? <span className="wv-size-dims">{dims(s)}</span> : null}
                      {s.price ? <span className="wv-size-price">{s.from ? t('wall_view.from', { price: s.price.formatted }) || s.price.formatted : s.price.formatted}</span> : null}
                    </span>
                  </label>
                ))}
              </fieldset>
            ) : <p className="wv-one">{dims(sizes8[0])}</p>}
          </div>
          <figure className="wv-figure">
            <div className={`wv-stage wv-stage--${frame}${photo ? ' wv-stage--photo' : ''}`} style={{ aspectRatio: ratio.toFixed(4) }}>
              {photo ? <Image image={photo} sizes="(max-width: 899px) 100vw, 62vw" /> : null}
              {sizes8.map((s, i) => {
                const at = place(s);
                return (
                  <div key={i} className={i === selected ? 'wv-art wv-art--on' : 'wv-art'} style={{ left: at.left, top: at.top, width: at.width, aspectRatio: (s.w / s.h).toFixed(4) }}>
                    <Image image={work.image} alt="" sizes="(max-width: 899px) 40vw, 24vw" />
                    <span className="uk-visually-hidden">{t('wall_view.size', { name: work.name, size: dims(s) })}</span>
                  </div>
                );
              })}
              {photo ? null : <span className="wv-floor" aria-hidden="true" />}
              {photo || personLeft < 0.02 ? null : (
                <span className="wv-person-box" style={{ left: pct(personLeft), width: pct(PERSON_W / wallW), height: pct(170 / wallH) }}>
                  <Person label={t('wall_view.figure', { height: inches ? unitText(67, 'inch') : unitText(170, 'centimeter') })} />
                </span>
              )}
            </div>
            <figcaption className="wv-caption">{t('wall_view.scale', { width: wallText })}</figcaption>
          </figure>
        </div>
      </Container>
    </section>
  );
}

export const styles = `
& .wv { padding: var(--uk-section-md) 0; }
& .wv--muted { background: var(--uk-color-muted-bg); }
& .wv-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 2fr); gap: clamp(28px, 5vw, 80px); align-items: center; }
& .wv-text .uk-heading { margin-bottom: var(--uk-space-3); }
& .wv-para { margin: 0 0 var(--uk-space-3); color: var(--uk-color-text-muted); }
& .wv-one { margin: var(--uk-space-2) 0 0; font-size: var(--uk-text-sm); color: var(--uk-color-text-muted); }
& .wv-sizes { display: grid; gap: var(--uk-space-2); margin: var(--uk-space-5) 0 0; padding: 0; border: 0; min-width: 0; }
& .wv-size { position: relative; display: block; cursor: pointer; }
& .wv-pick { position: absolute; width: 1px; height: 1px; margin: 0; opacity: 0; }
& .wv-chip { display: grid; grid-template-columns: 56px minmax(0, 1fr) auto; grid-template-rows: auto auto; column-gap: var(--uk-space-4); align-items: center; padding: var(--uk-space-3); border: var(--uk-border-width, 1px) solid var(--uk-color-line-strong); border-radius: var(--uk-radius-sm); background: var(--uk-color-bg); }
& .wv-pick:checked + .wv-chip { border-color: var(--uk-color-ink); box-shadow: inset 0 0 0 1px var(--uk-color-ink); }
& .wv-pick:focus-visible + .wv-chip { outline: 2px solid var(--uk-color-ink); outline-offset: 2px; }
& .wv-shape { grid-row: span 2; display: flex; align-items: flex-end; justify-content: center; width: 56px; height: 44px; }
& .wv-shape > i { display: block; min-width: 6px; min-height: 6px; overflow: hidden; background: var(--uk-color-surface); box-shadow: 0 0 0 1px var(--uk-color-line-strong), 0 2px 4px color-mix(in srgb, var(--uk-color-ink) 16%, transparent); }
& .wv-shape > i > .uk-image { width: 100%; height: 100%; object-fit: cover; }
& .wv-size-name { font-size: var(--uk-text-sm); font-weight: 600; color: var(--uk-color-ink); }
& .wv-size-dims { grid-column: 2; font-size: var(--uk-text-xs); color: var(--uk-color-text-muted); }
& .wv-size-price { grid-column: 3; grid-row: 1 / span 2; font-size: var(--uk-text-sm); color: var(--uk-color-ink); font-variant-numeric: tabular-nums; }
& .wv-figure { margin: 0; }
& .wv-stage { position: relative; width: 100%; overflow: hidden; background: var(--uk-color-surface); }
& .wv--muted .wv-stage:not(.wv-stage--photo) { background: var(--uk-color-bg); }
& .wv-stage > .uk-image { width: 100%; height: 100%; object-fit: cover; }
& .wv-floor { position: absolute; left: 0; right: 0; bottom: 0; height: 1.5%; min-height: 6px; background: var(--uk-color-line-strong); }
& .wv-art { position: absolute; display: none; background: var(--uk-color-surface); box-shadow: 0 6px 18px color-mix(in srgb, var(--uk-color-ink) 22%, transparent), 0 1px 2px color-mix(in srgb, var(--uk-color-ink) 20%, transparent); }
& .wv-art--on { display: block; }
& .wv-art > .uk-image { width: 100%; height: 100%; object-fit: contain; background: transparent; }
& .wv-stage--thin .wv-art { border: 3px solid var(--uk-color-ink); }
& .wv-stage--mat .wv-art { border: 3px solid var(--uk-color-ink); padding: 7%; }
& .wv-person-box { position: absolute; bottom: 1.5%; display: block; color: var(--uk-color-text-subtle); opacity: .55; }
& .wv-person { display: block; width: 100%; height: 100%; fill: currentColor; }
& .wv-caption { margin-top: var(--uk-space-3); font-size: var(--uk-text-sm); color: var(--uk-color-text-muted); }
& .wv:has(.wv-pick:checked) .wv-art--on { display: none; }
& .wv:has(.wv-size:nth-of-type(1) .wv-pick:checked) .wv-art:nth-of-type(1),
& .wv:has(.wv-size:nth-of-type(2) .wv-pick:checked) .wv-art:nth-of-type(2),
& .wv:has(.wv-size:nth-of-type(3) .wv-pick:checked) .wv-art:nth-of-type(3),
& .wv:has(.wv-size:nth-of-type(4) .wv-pick:checked) .wv-art:nth-of-type(4),
& .wv:has(.wv-size:nth-of-type(5) .wv-pick:checked) .wv-art:nth-of-type(5),
& .wv:has(.wv-size:nth-of-type(6) .wv-pick:checked) .wv-art:nth-of-type(6),
& .wv:has(.wv-size:nth-of-type(7) .wv-pick:checked) .wv-art:nth-of-type(7),
& .wv:has(.wv-size:nth-of-type(8) .wv-pick:checked) .wv-art:nth-of-type(8) { display: block; }
@media (prefers-reduced-motion: no-preference) {
  & .wv-art { animation: settle .45s cubic-bezier(.2, .7, .2, 1); }
}
@keyframes settle { from { opacity: 0; transform: translateY(6px); } }
@media (max-width: 899px) {
  & .wv { padding: var(--uk-section-sm) 0; }
  & .wv-grid { grid-template-columns: minmax(0, 1fr); }
  & .wv-figure { order: -1; margin: 0 calc(-1 * var(--uk-gutter)); }
  & .wv-caption { padding: 0 var(--uk-gutter); }
}
`;
