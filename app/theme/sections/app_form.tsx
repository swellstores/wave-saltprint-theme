import { useId } from 'react';
import type { AppActionData, AppActionField, SiteInfo } from 'ui-kit';
import { AppAction, Container, Heading, Icon, Section, sectionColours, Text } from 'ui-kit';

// An installed app's form (2026-11-28): the merchant, or the AI, picks one of the store's apps' storefront forms (a price
// match request, a quote, a sign-up) and the section shows its fields, posting to the app through ui-kit AppAction. The
// fields are the app's own, in its order and with its rules; the words around them are the section's. After a send the
// shopper comes back here (or to the page in return_to): a field the app or Wave refused shows its reason under it, with
// what the shopper typed kept, and once it is sent the section's own words (success) take the form's place, with the
// app's message, when it sent one, under them. A new form starts with STARTER as those words: an app that answers in words
// of its own says it better, so until the merchant writes theirs the app's take their place. Nothing while no form is
// picked, or when its app is gone.
const STARTER = 'Thanks, we got it.';
export const schema = {
  label: 'App form',
  icon: 'mail',
  fields: [
    { id: 'form', type: 'app_action', label: 'Form' },
    { id: 'heading', type: 'text', label: 'Heading' },
    { id: 'intro', type: 'textarea', label: 'Text' },
    { id: 'submit', type: 'text', label: 'Button label', default: 'Send' },
    { id: 'success', type: 'text', label: 'Message once sent', start: 'Thanks, we got it.' },
    { id: 'return_to', type: 'url', label: 'Page after sending' },
    { id: 'align', type: 'select', label: 'Alignment', options: ['left', 'center'], default: 'left' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Props = {
  form?: AppActionData | null; heading?: string; intro?: string; submit?: string; success?: string; return_to?: string; align?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string; site?: SiteInfo;
};

// One field as its type asks: a box to tick, a list of its options, a text area, or a line (email and number typed so);
// a hidden one goes as it is, empty (the app fills what it needs; its refusal shows as a line of its own). value: what
// the shopper typed before a refusal.
function FormField({ field, value, error }: { field: AppActionField; value?: string; error?: string }) {
  const id = useId();
  if (field.type === 'hidden') {
    return (
      <>
        <input type="hidden" name={field.id} value="" />
        {error ? <p className="uk-notice uk-notice--error" role="alert">{error}</p> : null}
      </>
    );
  }
  const errorId = error ? `${id}-error` : undefined;
  const note = error ? <span id={errorId} className="uk-field-hint" role="alert" style={{ color: 'var(--uk-color-error, var(--uk-color-sale-price, var(--uk-color-sale)))' }}>{error}</span> : null;
  if (field.type === 'boolean') {
    return (
      <div className="uk-field-group">
        <label className="uk-check">
          <input type="checkbox" name={field.id} value="true" required={field.required} defaultChecked={value === 'true' || value === 'on'} aria-invalid={error ? true : undefined} aria-describedby={errorId} />
          <span>{field.label}</span>
        </label>
        {note}
      </div>
    );
  }
  let control;
  if (field.type === 'select') {
    control = (
      <span className="uk-select">
        <select id={id} className="uk-input" style={{ borderColor: error ? 'var(--uk-color-sale)' : undefined }} name={field.id} required={field.required} defaultValue={value ?? ''} aria-invalid={error ? true : undefined} aria-describedby={errorId}>
          <option value="" disabled={field.required}></option>
          {(field.options ?? []).map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
        <Icon name="chevron" size={18} />
      </span>
    );
  } else if (field.type === 'textarea') {
    control = <textarea id={id} className="uk-input" style={{ borderColor: error ? 'var(--uk-color-sale)' : undefined }} name={field.id} rows={5} maxLength={field.max} required={field.required} defaultValue={value} aria-invalid={error ? true : undefined} aria-describedby={errorId} />;
  } else {
    const type = field.type === 'email' ? 'email' : field.type === 'number' ? 'number' : 'text';
    control = (
      <input
        id={id} className="uk-input" style={{ borderColor: error ? 'var(--uk-color-sale)' : undefined }} type={type} name={field.id} step={type === 'number' ? 'any' : undefined} maxLength={type === 'text' ? field.max : undefined}
        autoComplete={type === 'email' ? 'email' : undefined} required={field.required} defaultValue={value} aria-invalid={error ? true : undefined} aria-describedby={errorId}
      />
    );
  }
  return (
    <div className="uk-field-group">
      <label className="uk-field" htmlFor={id}>
        <span className="uk-label">{field.label}</span>
      </label>
      {control}
      {note}
    </div>
  );
}

export default function AppForm({ form, heading, intro, submit, success, return_to, align = 'left', site, ...colours }: Props) {
  const anchor = useId();
  if (!form || form.status !== 'ok' || !form.fields.length) return null;
  const flash = site?.app_flash && site.app_flash.app === form.app && site.app_flash.action === form.action ? site.app_flash : null;
  const sent = !!flash && !flash.errors && !!success;
  const theirs = !!flash?.message; // (the app's own answer: Wave puts it in the slot below)
  const words = theirs && (success === STARTER || success === flash.message) ? '' : success;
  const title = heading || form.label;
  const center = align === 'center';
  const back = return_to || `${site?.page.path ?? '/'}#${anchor}`;
  return (
    <div id={anchor}>
      <Section space="md" style={{ ...sectionColours(colours) }}>
        <Container width="narrow" align={center ? 'center' : 'left'}>
          <div style={{ maxWidth: 560, margin: center ? '0 auto' : undefined }}>
            {title ? <Heading level={2} size="lg">{title}</Heading> : null}
            {intro ? <div style={{ marginTop: 'var(--uk-space-3)' }}><Text tone="muted">{intro}</Text></div> : null}
            <div style={{ marginTop: title || intro ? 'var(--uk-space-6)' : undefined, textAlign: 'start' }}>
              {sent ? (
                <>
                  {words ? <p className="uk-notice" role="status">{words}</p> : null}
                  {theirs ? <div style={{ marginTop: words ? 'var(--uk-space-3)' : undefined }}><div data-site-notice-slot="form" /></div> : null}
                </>
              ) : (
                <AppAction app={form.app} action={form.action} returnTo={back} flash={flash}>
                  {({ values, errors }) => (
                    <div style={{ display: 'grid', gap: 'var(--uk-space-5)' }}>
                      {form.fields.map((f) => <FormField key={f.id} field={f} value={values[f.id]} error={errors[f.id]} />)}
                      <div>
                        <button type="submit" className="uk-button uk-button--primary">{submit || 'Send'}</button>
                      </div>
                    </div>
                  )}
                </AppAction>
              )}
            </div>
          </div>
        </Container>
      </Section>
    </div>
  );
}
