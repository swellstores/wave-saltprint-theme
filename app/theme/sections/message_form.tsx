import type { FormField, SiteInfo, Translate } from 'ui-kit';
import { Container, formFields, Heading, MessageForm, Section, sectionColours, Text } from 'ui-kit';

// A form shoppers write to the store with (2026-12-29): each message is emailed to the store and kept in its dashboard,
// under Customers › Form messages (ui-kit MessageForm), named after the form (Form name, else the heading). The merchant
// picks its fields. The first of type name, email and paragraph are who writes, the address the store answers and the
// message; the others go along with it under their labels. Once sent, the section's own words take the form's place; a
// send that failed keeps what was typed and says why.
// (contact_form, its retired namesake, never sent anything; stored pages still show the contact details it had.)
// A form beside the page's own title and text is page_form.
// Nothing on the password page, which takes no message, nor without a field.
export const schema = {
  label: 'Contact form',
  icon: 'mail',
  fields: [
    { id: 'heading', type: 'text', label: 'Heading', default: 'Contact us' },
    { id: 'intro', type: 'textarea', label: 'Text' },
    { id: 'form_name', type: 'text', label: 'Form name', help: 'How its messages are named in your dashboard.' },
    {
      id: 'fields', type: 'list', label: 'Fields', max: 12,
      item: [
        { id: 'label', type: 'text', label: 'Label' },
        { id: 'type', type: 'select', label: 'Type', options: ['name', 'email', 'phone', 'company', 'text', 'paragraph', 'choices', 'checkbox'], default: 'text' },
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
    { id: 'width', type: 'select', label: 'Width', options: ['narrow', 'wide'], default: 'narrow' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Props = {
  t: Translate;
  heading?: string; intro?: string; form_name?: string; fields?: FormField[]; news?: string; news_label?: string; submit?: string; success?: string; align?: string; width?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string; site?: SiteInfo;
};

export default function MessageFormSection({ t, heading, intro, form_name, fields, news, news_label, submit, success, align = 'left', width, site, ...colours }: Props) {
  const shown = formFields(fields);
  if (!shown.length || site?.page.kind === 'password') return null;
  const center = align === 'center';
  // wide, on a site with nothing to sell yet (site.shop false), its words stand beside the form, which alone left the
  // other half of the page empty
  const beside = site?.shop === false && width === 'wide' && !center && Boolean(heading || intro);
  const words = (
    <>
      {heading ? <Heading level={2} size="lg">{heading}</Heading> : null}
      {intro ? <div style={{ marginTop: 'var(--uk-space-3)' }}><Text tone="muted">{intro}</Text></div> : null}
    </>
  );
  return (
    <Section space="md" style={{ ...sectionColours(colours) }}>
      <Container width={width === 'wide' ? 'wide' : 'narrow'} align={center ? 'center' : 'left'}>
        <div className={beside ? 'uk-split' : undefined} style={{ gridTemplateColumns: beside ? 'minmax(0, 1fr) minmax(0, 1fr)' : undefined, gap: beside ? 'var(--uk-space-6) var(--uk-space-8)' : undefined, alignItems: beside ? 'start' : undefined, maxWidth: beside ? undefined : 560, margin: center ? '0 auto' : undefined }}>
          {beside ? <div>{words}</div> : words}
          <MessageForm
            site={site} form={form_name || heading} fields={shown} choose={t('common.choose')} news={news === 'show' ? news_label : undefined} submit={submit}
            sent={success ? <p className="uk-notice">{success}</p> : undefined}
            style={{ marginTop: !beside && (heading || intro) ? 'var(--uk-space-6)' : undefined, textAlign: 'start' }}
          />
        </div>
      </Container>
    </Section>
  );
}
