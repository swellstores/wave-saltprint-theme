import type { ProductData, SiteInfo, Translate } from 'ui-kit';
import { Container, Eyebrow, Heading, Image, ProductForm, safeUrl, sectionColours, telHref } from 'ui-kit';

// Commissions: how a commission works (the merchant's steps), when the studio is taking them and a price guide, then a
// request that goes through the store's own contact details: an email to the store's support address with the
// subject and the questions the merchant sets already written in, or a page of the merchant's choosing; the store's
// phone beside it. Optionally a deposit product (its text options can carry the brief) with its add-to-cart form, so a
// request can be paid for at checkout. Without an email, a page or a deposit, it shows the steps only.
// Later: an app's commission form, through the app bridge (an action), in place of the email.
export const schema = {
  label: 'Commission request',
  fields: [
    { id: 'eyebrow', type: 'text', label: 'Eyebrow', default: 'Commissions' },
    { id: 'heading', type: 'text', label: 'Heading', default: 'Commission a work' },
    { id: 'text', type: 'textarea', label: 'Text', default: 'Tell us about the piece you have in mind: what it shows, how big it should be and where it will live.' },
    { id: 'image', type: 'image', label: 'Photo', help: 'For example, the studio or a past commission.' },
    { id: 'availability', type: 'text', label: 'Availability', help: 'For example, Taking commissions for spring.' },
    { id: 'price_note', type: 'text', label: 'Price guide', help: 'For example, Portraits from $1,200.' },
    {
      id: 'steps', type: 'list', label: 'How it works, step by step', max: 5,
      item: [
        { id: 'title', type: 'text', label: 'Step' },
        { id: 'text', type: 'textarea', label: 'Text' },
      ],
      default: [],
    },
    { id: 'button_label', type: 'text', label: 'Button label', default: 'Request a commission' },
    { id: 'subject', type: 'text', label: 'Email subject', default: 'Commission request' },
    { id: 'questions', type: 'textarea', label: 'Questions written into the email', default: 'What would you like made?\nSize:\nWhere will it live?\nBudget:\nWhen would you like it?' },
    { id: 'link_href', type: 'url', label: 'Send requests to a page instead', help: 'Leave empty to email the store.' },
    { id: 'deposit', type: 'product', label: 'A deposit product', help: 'Optional.' },
    { id: 'deposit_heading', type: 'text', label: 'Heading above the deposit', default: 'Place a deposit' },
    { id: 'tone', type: 'select', label: 'Background', options: ['muted', 'page'], default: 'muted' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Props = {
  t: Translate; site?: SiteInfo;
  eyebrow?: string; heading?: string; text?: string; image?: { url: string; alt?: string; width?: number; height?: number } | null;
  availability?: string; price_note?: string; steps?: { title?: string; text?: string }[]; button_label?: string; subject?: string; questions?: string;
  link_href?: string; deposit?: ProductData | null; deposit_heading?: string; tone?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};

export default function CommissionRequest(p: Props) {
  const { t } = p;
  const store = p.site?.store;
  const steps = (p.steps ?? []).filter((s) => s && (s.title || s.text));
  const deposit = p.deposit && typeof p.deposit === 'object' && typeof p.deposit.id === 'string' ? p.deposit : null;
  const email = store?.support_email ?? '';
  const query = [p.subject ? `subject=${encodeURIComponent(p.subject)}` : '', p.questions ? `body=${encodeURIComponent(p.questions)}` : ''].filter(Boolean).join('&');
  const request = { href: p.link_href ? safeUrl(p.link_href) : email ? safeUrl(`mailto:${email}${query ? `?${query}` : ''}`) : undefined };
  const call = { href: telHref(store?.support_phone) };
  // the words around the number, so it stands in <bdi>: a page read right to left keeps its + in front
  const number = store?.support_phone ?? '';
  const [before, after] = ((number && t('commission.call', { phone: number })) || number).split(number);
  if (!p.heading && !steps.length && !request.href && !deposit) return null;
  const paragraphs = String(p.text ?? '').split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);
  const photo = p.image && typeof p.image === 'object' && p.image.url ? { url: p.image.url, alt: p.image.alt ?? '', width: p.image.width, height: p.image.height } : null;
  const labels = {
    add: t('product.add_to_cart'), sold_out: t('product.sold_out'), unavailable: t('product.unavailable'), preorder: t('product.preorder'), backorder: t('product.backorder'),
    was: t('product.was'), now: t('product.now'), quantity: '', purchase: t('product.purchase_options'), one_time: t('product.one_time'), subscribe: t('product.subscribe'), trial: t('product.trial'),
  };
  return (
    <section className={`cr${p.tone === 'page' ? '' : ' cr--muted'}${photo ? ' cr--photo' : ''}`} style={{ ...sectionColours(p) }}>
      <Container>
        <div className="cr-grid">
          <div className="cr-main">
            {p.eyebrow ? <Eyebrow>{p.eyebrow}</Eyebrow> : null}
            {p.heading ? <Heading size="lg">{p.heading}</Heading> : null}
            {paragraphs.map((x, i) => <p key={i} className="cr-text">{x}</p>)}
            {p.availability || p.price_note ? (
              <p className="cr-facts">
                {p.availability ? <span className="cr-open"><i aria-hidden="true" />{p.availability}</span> : null}
                {p.price_note ? <span>{p.price_note}</span> : null}
              </p>
            ) : null}
            {steps.length ? (
              <ol className="cr-steps">
                {steps.map((s, i) => (
                  <li key={i}>
                    <span className="cr-num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                    {s.title ? <h3 className="cr-step">{s.title}</h3> : null}
                    {s.text ? <p className="cr-step-text">{s.text}</p> : null}
                  </li>
                ))}
              </ol>
            ) : null}
            {request.href || call.href ? (
              <div className="cr-actions">
                {request.href && p.button_label ? <a className="uk-button uk-button--primary" href={request.href}>{p.button_label}</a> : null}
                {call.href && number ? <a className="cr-call" href={call.href}>{before}{after === undefined ? null : <><bdi>{number}</bdi>{after}</>}</a> : null}
              </div>
            ) : null}
            {deposit ? (
              <div className="cr-deposit">
                {p.deposit_heading ? <h3 className="cr-deposit-title">{p.deposit_heading}</h3> : null}
                <p className="cr-deposit-name"><a href={deposit.url}>{deposit.name}</a></p>
                {deposit.summary ? <p className="cr-text">{deposit.summary}</p> : null}
                <ProductForm product={deposit} labels={labels} locale={p.site?.locale} />
              </div>
            ) : null}
          </div>
          {photo ? (
            <div className="cr-photo">
              <Image image={photo} sizes="(max-width: 899px) 100vw, 40vw" />
            </div>
          ) : null}
        </div>
      </Container>
    </section>
  );
}

export const styles = `
& .cr { padding: var(--uk-section-md) 0; }
& .cr--muted { background: var(--uk-color-muted-bg); }
& .cr-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: clamp(28px, 5vw, 80px); align-items: start; }
& .cr--photo .cr-grid { grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); }
& .cr-main { max-width: 52rem; }
& .cr-main .uk-heading { margin-bottom: var(--uk-space-4); }
& .cr-text { max-width: 38rem; margin: 0 0 var(--uk-space-4); color: var(--uk-color-text-muted); }
& .cr-facts { display: flex; flex-wrap: wrap; gap: var(--uk-space-2) var(--uk-space-5); margin: var(--uk-space-2) 0 0; font-size: var(--uk-text-sm); color: var(--uk-color-ink); }
& .cr-open { display: inline-flex; align-items: center; gap: 8px; }
& .cr-open > i { width: 8px; height: 8px; border-radius: 50%; background: var(--uk-color-success); }
& .cr-steps { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 150px), 1fr)); gap: var(--uk-space-5); margin: var(--uk-space-6) 0 0; padding: var(--uk-space-5) 0 0; border-top: 1px solid var(--uk-color-line-strong); list-style: none; counter-reset: none; }
& .cr-num { display: block; margin-bottom: var(--uk-space-2); font-size: var(--uk-text-sm); color: var(--uk-color-text-muted); font-variant-numeric: tabular-nums; }
& .cr-step { margin: 0 0 var(--uk-space-1); font-family: var(--uk-font-heading); font-size: var(--uk-heading-sm); font-weight: 400; line-height: 1.2; color: var(--uk-color-heading); }
& .cr-step-text { margin: 0; font-size: var(--uk-text-sm); color: var(--uk-color-text-muted); }
& .cr-actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--uk-space-3) var(--uk-space-5); margin-top: var(--uk-space-6); }
& .cr-call { font-size: var(--uk-text-sm); color: var(--uk-color-ink); text-underline-offset: 4px; }
& .cr-deposit { display: grid; gap: var(--uk-space-3); max-width: 28rem; margin-top: var(--uk-space-7); padding-top: var(--uk-space-5); border-top: 1px solid var(--uk-color-line-strong); }
& .cr-deposit-title { margin: 0; font-size: 12px; font-weight: 600; letter-spacing: .14em; text-transform: uppercase; color: var(--uk-color-text-muted); }
& .cr-deposit-name { margin: 0; font-family: var(--uk-font-heading); font-size: var(--uk-heading-sm); }
& .cr-deposit-name a { color: inherit; text-decoration: none; }
& .cr-deposit .cr-text { margin: 0; }
& .cr-photo { overflow: hidden; background: var(--uk-color-tile); }
& .cr-photo > .uk-image { width: 100%; height: auto; }
@media (max-width: 899px) {
  & .cr { padding: var(--uk-section-sm) 0; }
  & .cr--photo .cr-grid { grid-template-columns: minmax(0, 1fr); }
  & .cr-photo { order: -1; }
}
`;
