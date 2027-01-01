import type { SiteInfo } from 'ui-kit';
import { ContactForm, Container, Field, Heading, newsletterOpen, Section, sectionColours, Text } from 'ui-kit';

// A form shoppers write to the store with (2026-12-29): each message is emailed to the store and kept in its dashboard,
// under Customers › Form messages (ui-kit ContactForm). The merchant picks its fields. The first of type name, email and
// paragraph are who writes, the address the store answers and the message; the others go along with it under their labels.
// Once sent, the section's own words take the form's place; a send that failed keeps what was typed and says why.
// (contact_form, its retired namesake, never sent anything; stored pages still show the contact details it had.)
// Nothing on the password page, which takes no message, nor without a field.
export const schema = {
  label: 'Contact form',
  icon: 'mail',
  fields: [
    { id: 'heading', type: 'text', label: 'Heading', default: 'Contact us' },
    { id: 'intro', type: 'textarea', label: 'Text' },
    {
      id: 'fields', type: 'list', label: 'Fields', max: 12,
      item: [
        { id: 'label', type: 'text', label: 'Label' },
        { id: 'type', type: 'select', label: 'Type', options: ['name', 'email', 'phone', 'text', 'paragraph', 'choices', 'checkbox'], default: 'text' },
        { id: 'choices', type: 'textarea', label: 'Choices', help: 'One on each line.', shown_for: { type: ['choices'] } },
        { id: 'needed', type: 'select', label: 'Required', options: ['yes', 'no'], default: 'no' },
      ],
      default: [
        { label: 'Name', type: 'name', needed: 'yes' },
        { label: 'Email', type: 'email', needed: 'yes' },
        { label: 'Message', type: 'paragraph', needed: 'yes' },
      ],
    },
    { id: 'news', type: 'select', label: 'Email sign-up box', help: 'A box shoppers can tick to get your marketing emails.', options: ['hide', 'show'], default: 'hide' },
    { id: 'news_label', type: 'text', label: 'Sign-up box label', default: 'Email me news and offers' },
    { id: 'submit', type: 'text', label: 'Button label', default: 'Send' },
    { id: 'success', type: 'text', label: 'Message once sent', default: 'Thanks, we got your message.' },
    { id: 'align', type: 'select', label: 'Alignment', options: ['left', 'center'], default: 'left' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type FormField = { label?: string; type?: string; choices?: string; needed?: string };
type Props = {
  heading?: string; intro?: string; fields?: FormField[]; news?: string; news_label?: string; submit?: string; success?: string; align?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string; site?: SiteInfo;
};

const SENDER: Record<string, string> = { name: 'name', email: 'email', paragraph: 'message' };
const FILL: Record<string, string> = { name: 'name', email: 'email', phone: 'tel' };

export default function MessageForm({ heading, intro, fields = [], news, news_label, submit, success, align = 'left', site, ...colours }: Props) {
  const taken = new Set<string>();
  const shown = fields.filter((f) => f?.label && (f.type !== 'choices' || f.choices?.trim())).map((f, i) => {
    const kind = f.type ?? 'text';
    const own = SENDER[kind];
    const name = own && !taken.has(own) ? own : `field_${i + 1}`;
    taken.add(name);
    return { ...f, label: f.label!, name, fill: FILL[kind], required: f.needed === 'yes' };
  });
  if (!shown.length || site?.page.kind === 'password') return null;
  const center = align === 'center';
  return (
    <Section space="md" style={{ ...sectionColours(colours) }}>
      <Container width="narrow" align={center ? 'center' : 'left'}>
        <div style={{ maxWidth: 560, margin: center ? '0 auto' : undefined }}>
          {heading ? <Heading level={2} size="lg">{heading}</Heading> : null}
          {intro ? <div style={{ marginTop: 'var(--uk-space-3)' }}><Text tone="muted">{intro}</Text></div> : null}
          <ContactForm
            site={site} form={heading} labels={Object.fromEntries(shown.map((f) => [f.name, f.label]))}
            sent={success ? <p className="uk-notice">{success}</p> : undefined}
            style={{ marginTop: heading || intro ? 'var(--uk-space-6)' : undefined, textAlign: 'start' }}
          >
            {({ values, errors }) => (
              <div style={{ display: 'grid', gap: 'var(--uk-space-5)' }}>
                {shown.map((f) => (f.type === 'checkbox' ? (
                  <label key={f.name} className="uk-check">
                    <input type="checkbox" name={f.name} value="✓" required={f.required} defaultChecked={!!values[f.name]} />
                    <span>{f.label}</span>
                  </label>
                ) : (
                  <Field
                    key={f.name} label={f.label} name={f.name} required={f.required} value={values[f.name]} error={errors[f.name]}
                    type={f.type === 'email' ? 'email' : f.type === 'phone' ? 'tel' : 'text'} autocomplete={f.fill}
                    rows={f.type === 'paragraph' ? 5 : undefined} maxLength={f.type === 'paragraph' ? 5000 : f.type === 'choices' ? undefined : 200}
                    options={f.type === 'choices' ? ['', ...f.choices!.split('\n').map((c) => c.trim()).filter(Boolean)] : undefined}
                  />
                )))}
                {news === 'show' && news_label && taken.has('email') && newsletterOpen(site) ? (
                  <label className="uk-check">
                    <input type="checkbox" name="news" value="yes" />
                    <span>{news_label}</span>
                  </label>
                ) : null}
                <div>
                  <button type="submit" className="uk-button uk-button--primary">{submit || 'Send'}</button>
                </div>
              </div>
            )}
          </ContactForm>
        </div>
      </Container>
    </Section>
  );
}
