import type { ReactNode } from 'react';
import type { SiteInfo, Translate } from 'ui-kit';
import { Container, Eyebrow, Heading, Icon, Image, safeUrl, sectionColours } from 'ui-kit';

// Exhibitions and events: the merchant's list (Swell has no events), each with its dates, venue, a photo and a link to
// a page about it (a content page or a journal post). Sorted by date and grouped as the page is shown: what is on now
// (with its closing date), what is coming, and past shows as a short history by year. Dates are written in the page's
// language. Nothing until the merchant adds one.
export const schema = {
  label: 'Exhibitions and events',
  fields: [
    { id: 'eyebrow', type: 'text', label: 'Eyebrow' },
    { id: 'heading', type: 'text', label: 'Heading', default: 'Exhibitions and events' },
    { id: 'text', type: 'textarea', label: 'Text' },
    {
      id: 'items', type: 'list', label: 'Exhibitions and events', max: 16,
      item: [
        { id: 'title', type: 'text', label: 'Title' },
        { id: 'venue', type: 'text', label: 'Venue and city' },
        { id: 'start', type: 'text', label: 'Opens', help: 'Write it as YYYY-MM-DD.' },
        { id: 'end', type: 'text', label: 'Closes', help: 'Write it as YYYY-MM-DD. Leave empty for a one-day event.' },
        { id: 'note', type: 'text', label: 'Note', help: 'For example, an opening or a talk.' },
        { id: 'image', type: 'image', label: 'Photo' },
        { id: 'link', type: 'url', label: 'Link', help: 'A page about it.' },
      ],
      default: [],
    },
    { id: 'show_past', type: 'select', label: 'Past exhibitions', options: ['show', 'hide'], default: 'show' },
    { id: 'tone', type: 'select', label: 'Background', options: ['page', 'muted'], default: 'page' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Item = { title?: string; venue?: string; start?: string; end?: string; note?: string; image?: { url: string; alt?: string; width?: number; height?: number } | null; link?: string };
type Props = {
  t: Translate; site?: SiteInfo; eyebrow?: string; heading?: string; text?: string; items?: Item[]; show_past?: string; tone?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};

// A heading at the level its place in the section gives it.
function H({ level, className, children }: { level: number; className: string; children?: ReactNode }) {
  return level === 2 ? <h2 className={className}>{children}</h2> : level === 3 ? <h3 className={className}>{children}</h3> : <h4 className={className}>{children}</h4>;
}

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const dayOf = (v?: string) => (typeof v === 'string' && DAY.test(v.trim()) && !Number.isNaN(Date.parse(`${v.trim()}T00:00:00Z`)) ? v.trim() : '');

export default function ExhibitionList(p: Props) {
  const { t } = p;
  const locale = p.site?.locale || 'en-US';
  const today = new Date().toISOString().slice(0, 10);
  const items = (p.items ?? []).filter((x) => x && x.title).map((x) => {
    const start = dayOf(x.start);
    const end = dayOf(x.end) || start;
    const when = !start ? 'upcoming' : end < today ? 'past' : start <= today ? 'now' : 'upcoming';
    return { ...x, start, end, when };
  });
  if (!items.length) return null;
  const format = (iso: string, opts: Intl.DateTimeFormatOptions) => {
    try {
      return new Intl.DateTimeFormat(locale, { ...opts, timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`));
    } catch {
      return iso;
    }
  };
  const range = (a: string, b: string) => {
    if (!a) return '';
    if (!b || a === b) return format(a, { day: 'numeric', month: 'long', year: 'numeric' });
    try {
      return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).formatRange(new Date(`${a}T00:00:00Z`), new Date(`${b}T00:00:00Z`));
    } catch {
      return `${format(a, { day: 'numeric', month: 'long', year: 'numeric' })} – ${format(b, { day: 'numeric', month: 'long', year: 'numeric' })}`;
    }
  };
  const byDate = (a: { start: string }, b: { start: string }) => (a.start || '9999').localeCompare(b.start || '9999');
  const now = items.filter((x) => x.when === 'now').sort(byDate);
  const next = items.filter((x) => x.when === 'upcoming').sort(byDate);
  const past = p.show_past === 'hide' ? [] : items.filter((x) => x.when === 'past').sort((a, b) => b.start.localeCompare(a.start));
  if (!now.length && !next.length && !past.length) return null;
  // the section's heading is an h2; the group labels (Upcoming, Past) the next level; a card's title under its label
  const level = p.heading ? 3 : 2;
  const paragraphs = String(p.text ?? '').split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);
  const card = (x: (typeof items)[number], i: number, current: boolean, at: number) => {
    const href = { url: x.link ? safeUrl(x.link) : undefined };
    const img = x.image && x.image.url ? { url: x.image.url, alt: x.image.alt ?? '', width: x.image.width, height: x.image.height } : null;
    const title = href.url ? <a href={href.url}>{x.title}</a> : x.title;
    if (!current) {
      // what is coming, as a program: its dates, then what and where, then its photo
      return (
        <li key={i} className="ex-row">
          <p className="ex-when">{range(x.start, x.end)}</p>
          <div className="ex-what">
            <H level={at} className="ex-title">{title}</H>
            {x.venue ? <p className="ex-venue">{x.venue}</p> : null}
            {x.note ? <p className="ex-note">{x.note}</p> : null}
          </div>
          {img ? <div className="ex-thumb"><Image image={img} sizes="160px" /></div> : null}
        </li>
      );
    }
    return (
      <li key={i} className="ex-card ex-card--now">
        {img ? <div className="ex-photo"><Image image={img} sizes="(max-width: 699px) 100vw, 40vw" /></div> : null}
        <div className="ex-body">
          {current && t('exhibition.now_on') ? <p className="ex-badge"><i aria-hidden="true" />{t('exhibition.now_on')}</p> : null}
          <H level={at} className="ex-title">{title}</H>
          {x.venue ? <p className="ex-venue">{x.venue}</p> : null}
          {x.start ? <p className="ex-dates">{current && x.end !== x.start ? t('exhibition.until', { date: format(x.end, { day: 'numeric', month: 'long', year: 'numeric' }) }) || range(x.start, x.end) : range(x.start, x.end)}</p> : null}
          {x.note ? <p className="ex-note">{x.note}</p> : null}
          {href.url ? <span className="ex-more" aria-hidden="true"><Icon name="arrow" size={18} /></span> : null}
        </div>
      </li>
    );
  };
  const years = [...new Set(past.map((x) => x.start.slice(0, 4)))];
  return (
    <section className={`ex${p.tone === 'muted' ? ' ex--muted' : ''}`} style={{ ...sectionColours(p) }}>
      <Container>
        {p.eyebrow || p.heading || paragraphs.length ? (
          <div className="ex-head">
            {p.eyebrow ? <Eyebrow>{p.eyebrow}</Eyebrow> : null}
            {p.heading ? <Heading size="lg">{p.heading}</Heading> : null}
            {paragraphs.map((x, i) => <p key={i} className="ex-text">{x}</p>)}
          </div>
        ) : null}
        {now.length ? <ul className="ex-cards ex-cards--now">{now.map((x, i) => card(x, i, true, level))}</ul> : null}
        {next.length ? (
          <div className="ex-group">
            {t('exhibition.upcoming') ? <H level={level} className="ex-label">{t('exhibition.upcoming')}</H> : null}
            <ul className="ex-rows">{next.map((x, i) => card(x, i, false, t('exhibition.upcoming') ? level + 1 : level))}</ul>
          </div>
        ) : null}
        {past.length ? (
          <div className="ex-group">
            {t('exhibition.past') ? <H level={level} className="ex-label">{t('exhibition.past')}</H> : null}
            <dl className="ex-history">
              {years.map((y) => (
                <div key={y} className="ex-year">
                  <dt>{y}</dt>
                  {past.filter((x) => x.start.slice(0, 4) === y).map((x, i) => {
                    const href = { url: x.link ? safeUrl(x.link) : undefined };
                    return (
                      <dd key={i}>
                        {href.url ? <a href={href.url}>{x.title}</a> : <span className="ex-past-title">{x.title}</span>}
                        {x.venue ? <span className="ex-past-venue">{x.venue}</span> : null}
                      </dd>
                    );
                  })}
                </div>
              ))}
            </dl>
          </div>
        ) : null}
      </Container>
    </section>
  );
}

export const styles = `
& .ex { padding: var(--uk-section-md) 0; }
& .ex--muted { background: var(--uk-color-muted-bg); }
& .ex-head { max-width: 40rem; margin-bottom: var(--uk-space-7); }
& .ex-head .uk-heading { margin: 0; }
& .ex-text { margin: var(--uk-space-3) 0 0; color: var(--uk-color-text-muted); }
& .ex-cards { display: grid; gap: var(--uk-space-6); margin: 0 0 var(--uk-space-8); padding: 0; list-style: none; }
& .ex-rows { margin: 0; padding: 0; list-style: none; }
& .ex-row { position: relative; display: grid; grid-template-columns: 13rem minmax(0, 1fr) 150px; gap: var(--uk-space-5); align-items: start; padding: var(--uk-space-4) 0; border-bottom: 1px solid var(--uk-color-line); }
& .ex-row:first-child { padding-top: 0; }
& .ex-when { margin: 2px 0 0; font-size: var(--uk-text-sm); color: var(--uk-color-ink); font-variant-numeric: tabular-nums; }
& .ex-what { display: grid; gap: 4px; }
& .ex-thumb { aspect-ratio: 3 / 2; overflow: hidden; background: var(--uk-color-tile); }
& .ex-thumb > .uk-image { width: 100%; height: 100%; object-fit: cover; }
& .ex-card { position: relative; display: grid; grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); gap: clamp(24px, 4vw, 64px); align-items: center; }
& .ex-photo { aspect-ratio: 3 / 2; overflow: hidden; background: var(--uk-color-tile); }
& .ex-photo > .uk-image { width: 100%; height: 100%; object-fit: cover; }
& .ex-body { display: grid; gap: 4px; justify-items: start; }
& .ex-badge { display: inline-flex; align-items: center; gap: 8px; margin: 0 0 var(--uk-space-2); font-size: 12px; font-weight: 600; letter-spacing: .14em; text-transform: uppercase; color: var(--uk-color-ink); }
& .ex-badge > i { width: 8px; height: 8px; border-radius: 50%; background: var(--uk-color-highlight); }
& .ex-title { margin: 0; font-family: var(--uk-font-heading); font-size: var(--uk-heading-sm); font-weight: 400; line-height: 1.2; color: var(--uk-color-heading); }
& .ex-card--now .ex-title { font-size: var(--uk-heading-lg); line-height: 1.05; }
& .ex-title a { color: inherit; text-decoration: none; }
& .ex-title a::after { content: ""; position: absolute; inset: 0; }
& .ex-title a:hover { text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 4px; }
& .ex-venue, & .ex-dates { margin: 0; font-size: var(--uk-text-sm); color: var(--uk-color-ink); }
& .ex-dates { color: var(--uk-color-text-muted); font-variant-numeric: tabular-nums; }
& .ex-note { margin: var(--uk-space-1) 0 0; font-size: var(--uk-text-sm); color: var(--uk-color-text-muted); }
& .ex-more { margin-top: var(--uk-space-2); color: var(--uk-color-ink); }
& .ex-group { margin-top: var(--uk-space-7); }
& .ex-group:first-child, & .ex-head + .ex-group { margin-top: 0; }
& .ex-label { margin: 0 0 var(--uk-space-5); padding-bottom: var(--uk-space-3); border-bottom: 1px solid var(--uk-color-line); font-family: var(--uk-font-body); font-size: 12px; font-weight: 600; letter-spacing: .14em; text-transform: uppercase; color: var(--uk-color-text-muted); }
& .ex-history { display: grid; gap: var(--uk-space-4); margin: 0; }
& .ex-year { display: grid; grid-template-columns: 5rem minmax(0, 1fr); column-gap: var(--uk-space-5); row-gap: 6px; }
& .ex-year > dt { grid-column: 1; font-size: var(--uk-text-sm); font-weight: 600; font-variant-numeric: tabular-nums; }
& .ex-year > dd { grid-column: 2; display: flex; flex-wrap: wrap; gap: 2px var(--uk-space-3); margin: 0; font-size: var(--uk-text-sm); }
& .ex-year > dd a, & .ex-past-title { font-family: var(--uk-font-heading); font-size: var(--uk-text-md); font-style: italic; color: var(--uk-color-ink); }
& .ex-past-venue { color: var(--uk-color-text-muted); }
@media (max-width: 699px) {
  & .ex { padding: var(--uk-section-sm) 0; }
  & .ex-card { grid-template-columns: minmax(0, 1fr); }
  & .ex-row { grid-template-columns: minmax(0, 1fr) 96px; gap: var(--uk-space-2) var(--uk-space-4); }
  & .ex-when { grid-column: 1 / -1; }
  & .ex-year { grid-template-columns: 3.5rem minmax(0, 1fr); }
}
`;
