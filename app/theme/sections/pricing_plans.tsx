import type { ReactNode } from 'react';
import { useId } from 'react';
import type { SiteInfo, Translate } from 'ui-kit';
import { Container, Heading, sectionColours, Text } from 'ui-kit';

// Pricing plans, one to four side by side, each a Plan block (blocks/pricing_plan.tsx): a product sold by subscription, or
// a plan the merchant types ("Talk to us"). The blocks render on their own and this section can't read them, so what
// depends on them is the styles' work: the columns follow the cards that show (an unset or missing plan leaves no gap),
// the Monthly and Yearly choice is there only while a card has both (pp-both), and it picks which of the two such a card
// shows. No script: two radios (the chosen one's clear outline is what a high contrast mode draws). A browser without
// :has() shows both prices, each with its own button that says its price, and no choice.
// The names, prices, buttons and lists of the cards in a row stand on the same lines (subgrid): five rows a card, whatever
// each one leaves out. Three cards are never two and one under them: in one column, as a card alone, each has its list
// beside its price.
// The accent is the highlighted plan's button and nothing else; a card alone has it too.
// A signed-in customer gets a line that leads to their plan: changing it is the account's, and a second plan bought here
// would be billed beside the first. site.shopper is only on pages made for one shopper, which no shared cache keeps.
export const schema = {
  label: 'Pricing plans',
  icon: 'grid',
  fields: [
    { id: 'heading', type: 'text', label: 'Heading', default: 'Plans' },
    { id: 'intro', type: 'textarea', label: 'Text' },
    { id: 'note', type: 'textarea', label: 'Note under the plans', help: 'Such as taxes or how to cancel.' },
    { id: 'align', type: 'select', label: 'Alignment', options: ['left', 'center'], default: 'left' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
  blocks: { types: ['pricing_plan'], max: 4, default: [{ type: 'pricing_plan' }, { type: 'pricing_plan' }, { type: 'pricing_plan' }] },
} as const;

type Props = {
  t: Translate; site?: SiteInfo; blocks?: ReactNode;
  heading?: string; intro?: string; note?: string; align?: 'left' | 'center';
  background_colour?: string; text_colour?: string; accent_colour?: string;
};

// A card that shows is [data-block]:not(:empty), and on the canvas so is the place of one without a product (canvas-empty),
// which the merchant sees where its card will be; "two or more" is one of them after another, and so on, so a rule for more
// cards wins over a rule for fewer. --pp-chars is the price's length: a long one (1.234.567,89 CHF) gets smaller, never cut.
export const styles = `
& .pp { container-type: inline-size; }
& .pp-top { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; column-gap: var(--uk-space-6); }
& .pp-words { max-width: 44em; margin-bottom: 40px; }
& .pp-switch { min-width: 0; margin: 0 0 40px; padding: 0; border: 0; }
& .pp-center .pp-top { flex-direction: column; align-items: center; }
& .pp-switch > div { display: inline-flex; padding: 3px; border-radius: var(--uk-radius-pill); background: var(--uk-color-muted-bg); }
& .pp-switch label { position: relative; cursor: pointer; }
& .pp-switch input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
& .pp-switch span { display: grid; align-items: center; min-height: 40px; padding: 0 20px; border-radius: var(--uk-radius-pill); font-size: var(--uk-text-sm); font-weight: 600; line-height: 1.2; color: var(--uk-color-text-muted); }
& .pp-switch input:checked + span { background: var(--uk-color-bg); color: var(--uk-color-heading); box-shadow: 0 0 0 1px var(--uk-color-line-strong); outline: 2px solid transparent; outline-offset: -2px; }
& .pp-switch input:focus-visible + span { outline: 2px solid var(--uk-color-ink); outline-offset: 2px; }
& .pp:not(:has(.pp-both)) .pp-switch { display: none; }
& .pp-grid { display: grid; grid-template-columns: minmax(0, 1fr); column-gap: var(--uk-space-5); margin-bottom: calc(var(--uk-space-5) * -1); }
& .pp-grid > [data-block] { display: grid; grid-template-columns: minmax(0, 1fr); grid-row: span 5; min-width: 0; padding-bottom: var(--uk-space-5); }
& .pp-grid > [data-block]:empty { display: none; }
& .pp-card { display: grid; grid-template-columns: minmax(0, 1fr); align-items: start; min-width: 0; padding: var(--uk-space-6); border: 1px solid var(--uk-color-line-strong); border-radius: var(--uk-radius-lg); text-align: start; }
& .pp-card.is-lead { padding: calc(var(--uk-space-6) - 1px); border: 2px solid var(--uk-color-heading); }
& .pp-name { grid-row: 1; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--uk-space-1) var(--uk-space-3); }
& .pp-name .uk-heading { margin: 0; overflow-wrap: anywhere; }
& .pp-label { padding: 3px 10px; border: 1px solid var(--uk-color-line-strong); border-radius: var(--uk-radius-pill); font-size: var(--uk-text-xs); font-weight: 600; line-height: 1.3; color: var(--uk-color-heading); }
& .pp-text { grid-row: 2; margin: var(--uk-space-2) 0 0; font-size: var(--uk-text-sm); line-height: 1.5; color: var(--uk-color-text-muted); white-space: pre-line; text-wrap: pretty; }
& .pp-prices { grid-row: 3; container-type: inline-size; margin-top: var(--uk-space-5); font-size: var(--uk-text-sm); line-height: 1.5; color: var(--uk-color-text-muted); }
& .pp-prices p { margin: 0; text-wrap: pretty; }
& .pp-price { overflow-wrap: anywhere; }
& .pp-price span { display: inline-block; }
& .pp-amount + span { margin-inline-start: 3px; }
& .pp-amount { font-family: var(--uk-font-heading); font-size: max(20px, min(var(--uk-heading-lg), var(--pp-size, 44px), calc(140cqi / var(--pp-chars, 1)))); font-weight: var(--uk-font-heading-weight, 600); font-variant-numeric: lining-nums; line-height: 1.15; letter-spacing: -.02em; color: var(--uk-color-heading); }
& .pp-go { grid-row: 4; display: grid; align-self: stretch; margin-top: var(--uk-space-5); }
& .pp-go form { display: grid; }
& .pp-go .uk-button { min-height: 48px; padding-block: 8px; line-height: 1.2; text-align: center; white-space: normal; overflow-wrap: anywhere; }
& .pp-grid:has(> [data-block]:not(:empty) ~ [data-block]:not(:empty)) .pp-card:not(.is-lead) .uk-button { background: transparent; color: var(--uk-color-heading); box-shadow: inset 0 0 0 1px var(--uk-color-outline); }
& .pp-list { grid-row: 5; margin-top: var(--uk-space-5); font-size: var(--uk-text-sm); line-height: 1.5; }
& .pp-list p { margin: 0 0 var(--uk-space-3); font-weight: 600; color: var(--uk-color-heading); }
& .pp-list ul { display: grid; gap: 10px; margin: 0; padding: 0; list-style: none; }
& .pp-list li { display: flex; align-items: flex-start; gap: 10px; }
& .pp-list li span { min-width: 0; overflow-wrap: anywhere; text-wrap: pretty; }
& .pp-list svg { flex: none; margin: 3px 0 0; margin-inline-start: -2px; color: var(--uk-color-text-muted); }
& .pp-note { max-width: 60em; margin: var(--uk-space-6) 0 0; font-size: var(--uk-text-sm); color: var(--uk-color-text-muted); white-space: pre-line; text-wrap: pretty; }
& .pp-center .pp-note { margin-inline: auto; }
& .pp-note + .pp-note { margin-top: var(--uk-space-2); }
& .pp-hint { margin-top: var(--uk-space-3); font-size: var(--uk-text-xs); line-height: 1.4; color: var(--uk-color-text-muted); }
& .pp-grid:not(:has(> [data-block]:not(:empty:not(.canvas-empty)) ~ [data-block]:not(:empty:not(.canvas-empty)))) .pp-card:not(:has(ul)) { max-width: 480px; }
@supports (hyphenate-limit-chars: 14 5 5) {
  & .pp-card { hyphens: auto; hyphenate-limit-chars: 14 5 5; }
}
@supports selector(:has(*)) {
  & .pp-two { display: grid; grid-template-columns: minmax(0, 1fr); }
  & .pp-two > * { grid-area: 1 / 1; }
  & .pp:not(:has(.pp-yearly:checked)) .is-yearly, & .pp:has(.pp-yearly:checked) .is-monthly { visibility: hidden; }
}
@supports not selector(:has(*)) {
  & .pp-switch { display: none; }
  & .pp-two > * + * { margin-top: var(--uk-space-3); }
  & .pp-go.pp-two .uk-visually-hidden { position: static; width: auto; height: auto; margin: 0; clip: auto; white-space: normal; }
}
@supports (grid-template-rows: subgrid) {
  & .pp-grid > [data-block], & .pp-card { grid-template-rows: subgrid; }
  & .pp-card { grid-row: 1 / -1; }
}
@container (min-width: 600px) {
  & .pp-grid:has(> [data-block]:not(:empty:not(.canvas-empty)) ~ [data-block]:not(:empty:not(.canvas-empty))) { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  & .pp-grid:has(> [data-block]:not(:empty:not(.canvas-empty)) ~ [data-block]:not(:empty:not(.canvas-empty)) ~ [data-block]:not(:empty:not(.canvas-empty))) { grid-template-columns: minmax(0, 1fr); }
  & .pp-grid:has(> [data-block]:not(:empty:not(.canvas-empty)) ~ [data-block]:not(:empty:not(.canvas-empty)) ~ [data-block]:not(:empty:not(.canvas-empty)) ~ [data-block]:not(:empty:not(.canvas-empty))) { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@container (min-width: 600px) {
  & .pp-grid:not(:has(> [data-block]:not(:empty:not(.canvas-empty)) ~ [data-block]:not(:empty:not(.canvas-empty)))) .pp-card:has(ul) { grid-template: auto auto auto auto 1fr / repeat(2, minmax(0, 1fr)); column-gap: var(--uk-space-6); max-width: 920px; }
  & .pp-center .pp-grid > [data-block] { justify-items: center; }
  & .pp-center .pp-card { width: 100%; }
  & .pp-grid:not(:has(> [data-block]:not(:empty:not(.canvas-empty)) ~ [data-block]:not(:empty:not(.canvas-empty)))) .pp-card:has(ul) .pp-list { grid-area: 1 / 2 / -1; align-self: stretch; margin: 0; padding-inline-start: var(--uk-space-6); border-inline-start: 1px solid var(--uk-color-line); }
}
@container (min-width: 600px) and (max-width: 799.98px) {
  & .pp-grid:has(> [data-block]:not(:empty:not(.canvas-empty)) ~ [data-block]:not(:empty:not(.canvas-empty)) ~ [data-block]:not(:empty:not(.canvas-empty))):not(:has(> [data-block]:not(:empty:not(.canvas-empty)) ~ [data-block]:not(:empty:not(.canvas-empty)) ~ [data-block]:not(:empty:not(.canvas-empty)) ~ [data-block]:not(:empty:not(.canvas-empty)))):has(ul) .pp-card { grid-template: auto auto auto auto 1fr / repeat(2, minmax(0, 1fr)); column-gap: var(--uk-space-6); }
  & .pp-grid:has(> [data-block]:not(:empty:not(.canvas-empty)) ~ [data-block]:not(:empty:not(.canvas-empty)) ~ [data-block]:not(:empty:not(.canvas-empty))):not(:has(> [data-block]:not(:empty:not(.canvas-empty)) ~ [data-block]:not(:empty:not(.canvas-empty)) ~ [data-block]:not(:empty:not(.canvas-empty)) ~ [data-block]:not(:empty:not(.canvas-empty)))):has(ul) .pp-card:has(ul) .pp-list { grid-area: 1 / 2 / -1; align-self: stretch; margin: 0; padding-inline-start: var(--uk-space-6); border-inline-start: 1px solid var(--uk-color-line); }
}
@container (min-width: 800px) {
  & .pp-grid:has(> [data-block]:not(:empty:not(.canvas-empty)) ~ [data-block]:not(:empty:not(.canvas-empty)) ~ [data-block]:not(:empty:not(.canvas-empty))) { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  & .pp-grid:has(> [data-block]:not(:empty:not(.canvas-empty)) ~ [data-block]:not(:empty:not(.canvas-empty)) ~ [data-block]:not(:empty:not(.canvas-empty)) ~ [data-block]:not(:empty:not(.canvas-empty))) { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@container (min-width: 1040px) {
  & .pp-grid:has(> [data-block]:not(:empty:not(.canvas-empty)) ~ [data-block]:not(:empty:not(.canvas-empty)) ~ [data-block]:not(:empty:not(.canvas-empty)) ~ [data-block]:not(:empty:not(.canvas-empty))) { grid-template-columns: repeat(4, minmax(0, 1fr)); --pp-size: 36px; }
}
`;

export default function PricingPlans({ t, site, blocks, heading, intro, note, align = 'left', ...colours }: Props) {
  const group = useId();
  const customer = site?.shopper?.signed_in === true && site.store.accounts !== 'disabled' ? t('pricing.customer') : '';
  return (
    <section className="uk-if-blocks" style={{ padding: heading || intro ? 'var(--uk-section-md) 0' : '0 0 var(--uk-section-md)', ...sectionColours(colours) }}>
      <Container align={align === 'center' ? 'center' : undefined}>
        <div className={align === 'center' ? 'pp pp-center' : 'pp'}>
          <div className="pp-top">
            {heading || intro ? (
              <div className="pp-words">
                {heading ? <Heading>{heading}</Heading> : null}
                {intro ? <Text size="lg" tone="muted">{intro}</Text> : null}
              </div>
            ) : null}
            {!heading && t('pricing.title') ? <h2 className="uk-visually-hidden">{t('pricing.title')}</h2> : null}
            <fieldset className="pp-switch">
              <legend className="uk-visually-hidden">{t('pricing.billing')}</legend>
              <div>
                <label><input type="radio" name={group} value="monthly" defaultChecked /><span>{t('pricing.monthly')}</span></label>
                <label><input type="radio" name={group} value="yearly" className="pp-yearly" /><span>{t('pricing.yearly')}</span></label>
              </div>
            </fieldset>
          </div>
          <div className="pp-grid">{blocks}</div>
          {note ? <p className="pp-note">{note}</p> : null}
          {customer ? <p className="pp-note"><a href="/account">{customer}</a></p> : null}
        </div>
      </Container>
    </section>
  );
}
