import type { Money, ProductData, SiteInfo, SubscriptionPlan, Translate } from 'ui-kit';
import { Heading, Icon, periodText, pricesHiddenFor, safeUrl, SignInForPrices } from 'ui-kit';

// One plan of the Pricing plans section (sections/pricing_plans.tsx, whose styles lay it out). With a product its name,
// prices and trial are the product's own, so the card says what checkout charges; what the merchant types in their place
// counts only on a card without one (a plan that leads to sales). A product has one price on its card for each way it is
// billed by the month and by the year; any other plans of it don't show, and the canvas says so.
// The button buys the plan and goes on to checkout: a plain form, one for each price, with no script of Wave's
// (data-site-form), so it works the same without one. What a shopper must still choose, or what would make the amount
// another one than the card's (a minimum quantity), leads to the product's page instead. Each form says what its card
// shows: where the cart comes out otherwise (a price changed since, another currency) the shopper sees the cart first.
// Nothing for a card with neither a price nor a link, or for a product without a plan to buy. product false: one was picked
// and can't be shown now, so what was typed before it never takes its place.
export const schema = {
  label: 'Plan',
  icon: 'tag',
  fields: [
    { id: 'product', type: 'product', label: 'Product', help: 'A product sold by subscription. Its name and prices show here.', plans: true },
    { id: 'name', type: 'text', label: 'Name', help: 'Used when Product is empty.' },
    { id: 'text', type: 'textarea', label: 'Who it’s for', help: 'Empty: the start of the product’s description.' },
    { id: 'price', type: 'text', label: 'Price', help: 'An amount, or a word such as Custom. Used when Product is empty.' },
    { id: 'period', type: 'text', label: 'Beside the price', help: 'Such as a month. Used when Product is empty.' },
    { id: 'price_yearly', type: 'text', label: 'Yearly price', help: 'Used when Product is empty.' },
    { id: 'terms', type: 'text', label: 'Under the price', help: 'Words only, such as a minimum term. Checkout charges the plan’s price and nothing else.' },
    { id: 'features_title', type: 'text', label: 'Line above the list', help: 'Such as Everything in Starter, plus' },
    { id: 'features', type: 'textarea', label: 'What’s included', help: 'One on each line. Empty: the bullets in the product’s description.' },
    { id: 'button_label', type: 'text', label: 'Button label', help: 'Empty: Choose and the plan’s name.' },
    { id: 'button_link', type: 'url', label: 'Button link', help: 'Empty: the button sells the product.' },
    { id: 'highlight', type: 'select', label: 'Highlight', options: ['no', 'yes'], default: 'no' },
    { id: 'label', type: 'text', label: 'Small label', help: 'Shown by the name, such as Recommended.' },
  ],
} as const;

type Props = {
  t: Translate; site?: SiteInfo; product?: ProductData | null | false;
  name?: string; text?: string; price?: string; period?: string; price_yearly?: string; terms?: string;
  features_title?: string; features?: string; button_label?: string; button_link?: string; highlight?: string; label?: string;
};
// One price a card shows: monthly and yearly when it has both (the section's choice shows one), else '' and always there.
type View = { is: '' | 'monthly' | 'yearly'; price: string; say: string; under: string[]; plan?: SubscriptionPlan };

const PRICE = '{price}'; // the price's place in a Store text sentence, kept to set the price itself larger
const words = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const billed = (p: SubscriptionPlan, interval: SubscriptionPlan['interval'], count: number) => p.interval === interval && p.interval_count === count;

// Amounts as the page writes them (Money.formatted): in the language whose words for m are m's own, else in the page's.
function writer(m: Money, locale: string | undefined): Intl.NumberFormat {
  const format = (tag: string) => new Intl.NumberFormat(tag, { style: 'currency', currency: m.currency });
  const own = words(locale).replace(/_/g, '-') || 'en-US';
  try {
    return format(own).format(m.amount) === m.formatted || format('en-US').format(m.amount) !== m.formatted ? format(own) : format('en-US');
  } catch {
    return format('en-US');
  }
}
// An amount without its zero cents (bare), or a price of the store's just as the store writes it.
function write(m: Money, by: Intl.NumberFormat, bare: boolean): string {
  const { locale, currency } = by.resolvedOptions();
  return bare && by.format(m.amount) === m.formatted ? new Intl.NumberFormat(locale, { style: 'currency', currency, trailingZeroDisplay: 'stripIfInteger' }).format(m.amount) : m.formatted;
}

// The sentence with its price set larger: the words on either side stay together where they wrap, and keep the spaces the
// language has there. A sentence the merchant wrote without {price} follows it.
function Priced({ say, price }: { say: string; price: string }) {
  const at = say.indexOf(PRICE);
  const [before, after] = at < 0 ? ['', say ? ` ${say}` : ''] : [say.slice(0, at), say.slice(at + PRICE.length)];
  return (
    <p className="pp-price" style={{ '--pp-chars': price.length }}>
      {before.trim() ? <span>{before.trim()}</span> : null}{/\s$/.test(before) ? ' ' : ''}
      <span className="pp-amount">{price}</span>
      {/^\s/.test(after) ? ' ' : ''}{after.trim() ? <span>{after.trim()}</span> : null}
    </p>
  );
}

export default function PricingPlan({ t, site, product, name, text, price, period, price_yearly, terms, features_title, features, button_label, button_link, highlight, label }: Props) {
  if (product === false) return null;
  const given = product && typeof product === 'object' ? product : null;
  const hidden = given?.prices_hidden ?? pricesHiddenFor(site, t('product.sign_in_prices'), { label: t('product.prices_pending'), href: site?.theme_settings?.apply_page });
  const plans = (given?.purchase?.subscription?.plans ?? []).filter((p) => p?.price && typeof p.price.amount === 'number');
  // (a sample without a plan is an older Wave's, in the place of a product not chosen yet)
  const p = given && !(given.sample && !plans.length) ? given : null;
  if (p && (p.restricted || (!plans.length && !hidden))) return null;

  // the whole sentence for each way to bill, so a language can put its words on either side of the price
  const sentence = (interval: string, count: number): string => {
    if (count === 1 || (interval === 'monthly' && count === 12)) {
      if (interval === 'daily') return t('pricing.day', { price: PRICE });
      if (interval === 'weekly') return t('pricing.week', { price: PRICE });
      if (interval === 'yearly' || count === 12) return t('pricing.year', { price: PRICE });
      return t('pricing.month', { price: PRICE });
    }
    return t('pricing.every', { price: PRICE, period: periodText(count, interval, site?.locale) });
  };
  const monthly = plans.find((x) => billed(x, 'monthly', 1));
  const yearly = plans.find((x) => billed(x, 'yearly', 1) || billed(x, 'monthly', 12));
  const shown = monthly && yearly ? [monthly, yearly] : plans.slice(0, 1);
  const bare = shown.every((x) => Number.isInteger(x.price.amount));
  const typed = { price: words(price), yearly: words(price_yearly), period: words(period) };

  const planView = (plan: SubscriptionPlan): View => {
    const by = writer(plan.price, site?.locale);
    const amount = write(plan.price, by, bare);
    const say = sentence(plan.interval, plan.interval_count);
    const under: string[] = [];
    if (plan === yearly && monthly && plan.price.amount > 0 && !plan.limit) {
      // what a year comes to by the month, rounded up so it never promises less than it costs, and what it saves, down.
      // Not where the payments end (limit): one of two ways to pay a total, so twelve months aren't what the other costs
      const unit = 10 ** (by.resolvedOptions().maximumFractionDigits ?? 2);
      const each = Math.ceil((plan.price.amount / 12) * unit - 1e-6) / unit;
      const month = write({ amount: each, currency: plan.price.currency, formatted: by.format(each) }, by, bare);
      const percent = monthly.price.amount > 0 && !monthly.limit ? Math.floor((1 - plan.price.amount / (12 * monthly.price.amount)) * 100 + 1e-9) : 0;
      under.push(percent >= 1 ? t('pricing.each_month_save', { price: month, percent }) : t('pricing.month', { price: month }));
    }
    if (plan === monthly && yearly && yearly.price.amount > 0) under.push(t('pricing.or_year', { price: write(yearly.price, writer(yearly.price, site?.locale), bare) }));
    if (plan.trial_days) under.push(t('product.trial_then', { days: periodText(plan.trial_days, 'daily', site?.locale), price: say.replace(PRICE, amount) }));
    if (plan.limit) under.push(t('product.payments', { count: plan.limit }));
    return { is: !monthly || !yearly ? '' : plan === yearly ? 'yearly' : 'monthly', price: amount, say, under, plan };
  };
  const views: View[] = p ? shown.map(planView) : [
    ...(typed.price ? [{ is: typed.yearly ? 'monthly' as const : '' as const, price: typed.price, say: typed.period ? `${PRICE} ${typed.period}` : typed.yearly ? sentence('monthly', 1) : PRICE, under: [] }] : []),
    ...(typed.yearly ? [{ is: typed.price ? 'yearly' as const : '' as const, price: typed.yearly, say: sentence('yearly', 1), under: [] }] : []),
  ];
  const title = p ? p.name : words(name);
  const link = { url: words(button_link) ? safeUrl(words(button_link)) : undefined };
  if (!title || (!p && !views.length && !link.url)) return null;

  const about = (p?.description ?? []).filter((b) => b.text?.trim());
  const first = about.find((b) => b.kind === 'p' || b.kind === 'li');
  const who = words(text) || (first?.kind === 'p' ? (first.text.length <= 160 ? first.text : p?.summary ?? '') : '');
  const list = words(features) ? words(features).split('\n').map((x) => x.trim()).filter(Boolean) : about.filter((b) => b.kind === 'li').map((b) => b.text.trim());
  const both = !hidden && views.length > 1;

  const own = words(button_label);
  const choose = own || t('pricing.choose', { name: title }) || title;
  // what a button means when heard alone: the plan, when its words don't name it, and the price it buys
  const named = (button: string, v?: View) => `${button.includes(title) ? '' : `, ${title}`}${v ? `, ${v.say.replace(PRICE, v.price)}` : ''}`;
  const q = p?.quantity;
  const toChoose = !!p && ((p.variants ?? []).length > 0 || p.bundle_choices === true || (p.options ?? []).some((o) => o.variant || o.required) || (q?.min ?? 1) > 1 || (q?.step ?? 1) > 1);
  const to = { url: link.url ?? (p && !hidden && p.available !== false && toChoose ? p.url : undefined) };
  // Swell charges a free plan at its product's price, unless that is free too
  const sells = (v: View) => !!v.plan && (v.plan.price.amount > 0 || p?.price?.amount === 0);
  const button = (v: View) => {
    const says = own || (v.plan?.trial_days ? t('pricing.trial') : '') || choose;
    return (
      <form key={v.is} className={v.is ? `is-${v.is}` : undefined} method="post" action="/cart/add">
        <input type="hidden" name="product_id" value={p?.id} />
        <input type="hidden" name="quantity" value="1" />
        <input type="hidden" name="purchase_option[type]" value="subscription" />
        <input type="hidden" name="purchase_option[plan_id]" value={v.plan?.id} />
        <input type="hidden" name="next" value="checkout" />
        {v.plan ? <input type="hidden" name="shows" value={`${v.plan.price.amount} ${v.plan.price.currency} ${v.plan.interval} ${v.plan.interval_count} ${v.plan.trial_days || 0} ${v.plan.limit || 0}`} /> : null}
        <button type="submit" className="uk-button uk-button--primary uk-button--full">{says}<span className="uk-visually-hidden">{named(says, v)}</span></button>
      </form>
    );
  };
  const buys = p && !to.url && !hidden && p.available !== false ? views.filter(sells) : [];

  // for the merchant, on the canvas alone (uk-fill-in)
  const others = plans.filter((x) => !shown.includes(x)).map((x) => x.name || periodText(x.interval_count, x.interval, site?.locale));
  const hints = [
    others.length ? `Shows ${shown.map((x) => x.name || periodText(x.interval_count, x.interval, site?.locale)).join(' and ')}. This product’s other plans (${others.join(', ')}) don’t show here; make a product for each.` : '',
    !p && !link.url ? 'Add a button link, such as your contact page.' : '',
    p && !to.url && !hidden && views.some((v) => !sells(v)) ? 'Checkout can’t sell a free plan yet. Add a button link, such as your sign-up page.' : '',
  ].filter(Boolean);

  return (
    <div className={`pp-card${highlight === 'yes' ? ' is-lead' : ''}${both ? ' pp-both' : ''}`}>
      <div className="pp-name">
        <Heading level={3}>{title}</Heading>
        {words(label) ? <span className="pp-label">{words(label)}</span> : null}
      </div>
      {who ? <p className="pp-text">{who}</p> : null}
      {hidden || views.length || words(terms) ? (
        <div className="pp-prices">
          {hidden ? <p><SignInForPrices pricesHidden={hidden} /></p> : (
            <div className={both ? 'pp-two' : undefined}>
              {views.map((v) => (
                <div key={v.is} className={v.is ? `is-${v.is}` : undefined}>
                  <Priced say={v.say} price={v.price} />
                  {v.under.filter(Boolean).map((line, i) => <p key={i}>{line}</p>)}
                </div>
              ))}
            </div>
          )}
          {words(terms) ? <p>{words(terms)}</p> : null}
        </div>
      ) : null}
      {to.url ? (
        <div className="pp-go"><a className="uk-button uk-button--primary uk-button--full" href={to.url}>{choose}<span className="uk-visually-hidden">{named(choose)}</span></a></div>
      ) : p && p.available === false && !hidden ? (
        <div className="pp-go"><button type="button" className="uk-button uk-button--primary uk-button--full" disabled>{t('product.sold_out')}<span className="uk-visually-hidden">{`, ${title}`}</span></button></div>
      ) : buys.length ? (
        <div className={`pp-go${both ? ' pp-two' : ''}`}>{buys.map(button)}</div>
      ) : null}
      {list.length || hints.length ? (
        <div className={`pp-list${list.length ? '' : ' uk-fill-in'}`}>
          {list.length && words(features_title) ? <p>{words(features_title)}</p> : null}
          {list.length ? <ul>{list.map((x, i) => <li key={i}><Icon name="check" size={16} /><span>{x}</span></li>)}</ul> : null}
          {hints.map((h) => <div key={h} className="pp-hint uk-fill-in">{h}</div>)}
        </div>
      ) : null}
    </div>
  );
}
