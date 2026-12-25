import type { SiteInfo } from 'ui-kit';
import { Container, Eyebrow, Heading, safeUrl, sectionColours, telHref, Text } from 'ui-kit';

// A service page's Book band (the Service page template, page.service): a heading, a line of text, the Book button and
// a call link. {service} in the heading or text is the page's own title ("Book {service}" → "Book Prenatal Facial").
// The button goes where booking happens: a booking app's page, a product, a contact page or a scheduling site (empty:
// no button). The call link is the store's phone (Settings › Store), shown when Phone is show and the store has one.
// Nothing at all without a heading, text, button or phone.
export const schema = {
  label: 'Service booking',
  fields: [
    { id: 'eyebrow', type: 'text', label: 'Eyebrow' },
    { id: 'heading', type: 'text', label: 'Heading', default: 'Book {service}' },
    { id: 'text', type: 'textarea', label: 'Text', default: 'Choose a time that suits you. New here? Tell us when you book and we will help you pick the right treatment.' },
    { id: 'button_label', type: 'text', label: 'Button label', default: 'Book now' },
    { id: 'button_href', type: 'url', label: 'Button link', default: '/pages/contact' },
    { id: 'phone', type: 'select', label: 'Phone', options: ['show', 'hide'], default: 'show' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Props = {
  eyebrow?: string; heading?: string; text?: string; button_label?: string; button_href?: string; phone?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string; site?: SiteInfo;
};

export default function ServiceBooking({ eyebrow, heading, text, button_label, button_href, phone = 'show', site, ...colours }: Props) {
  const service = site?.page.title?.trim() || '';
  const fill = (s: string | undefined) => (s ?? '').replace(/\{service\}/g, service || 'an appointment').replace(/\s+/g, ' ').trim();
  const title = fill(heading);
  const words = fill(text);
  const number = phone === 'hide' ? '' : site?.store.support_phone ?? '';
  const contact = { book: button_label?.trim() && button_href ? safeUrl(button_href) : undefined, phone: telHref(number) };
  if (!title && !words && !contact.book && !contact.phone) return null;
  return (
    <section style={{ padding: 'var(--uk-section-sm) 0', background: 'var(--uk-color-muted-bg)', ...sectionColours(colours) }}>
      <Container>
        <div style={{ display: 'grid', gap: 'var(--uk-space-4)', justifyItems: 'start', maxWidth: '62ch' }}>
          {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
          {title ? <Heading>{title}</Heading> : null}
          {words ? <Text tone="muted">{words}</Text> : null}
          {contact.book || contact.phone ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--uk-space-3)', marginTop: 'var(--uk-space-2)' }}>
              {contact.book ? <a className="uk-button uk-button--primary" href={contact.book}>{button_label}</a> : null}
              {contact.phone ? <a className="uk-button uk-button--secondary" href={contact.phone}><bdi>{number}</bdi></a> : null}
            </div>
          ) : null}
        </div>
      </Container>
    </section>
  );
}
