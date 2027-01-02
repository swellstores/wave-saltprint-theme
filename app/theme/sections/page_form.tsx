import type { FormField, PageData, SiteInfo, Translate } from 'ui-kit';
import { Container, formFields, Heading, Icon, MessageForm, RichText, sectionColours } from 'ui-kit';

// A content page's title and text with a form beside them, for a page whose point is the form (a demo request, a quote, a
// booking request). The words come first where lines start and the form stands on a panel at the other side from 901 px
// wide; under that it is one column, the merchant's points after the form, so the form is near the top. The title is the
// page's own (h1) on its own address, as in page_content. The form is message_form's (ui-kit MessageForm): its messages are
// emailed to the store and kept in its dashboard, under Customers › Form messages. Once sent, the merchant's words stand in
// the form's place on the panel; a send that failed keeps what was typed and says why.
// Without a field it is the page's words alone.
export const schema = {
  label: 'Page text and form',
  icon: 'mail',
  fields: [
    { id: 'page', type: 'content_page', label: 'Page', default: 'current' },
    { id: 'points', type: 'list', label: 'Points', help: 'Short lines with a check mark, with the page’s text.', max: 6, item: [{ id: 'text', type: 'text', label: 'Text' }] },
    { id: 'form_heading', type: 'text', label: 'Form heading' },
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
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Props = {
  t: Translate;
  page?: PageData | null; points?: { text?: string }[]; form_heading?: string; form_name?: string; fields?: FormField[]; news?: string; news_label?: string; submit?: string; success?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string; site?: SiteInfo;
};

// From 901 px wide the words begin where the panel does, the points right under them. The title is never wider than its
// column: it is smaller in a narrow one, and a long word in it breaks rather than running under the panel.
// The form's anchor, where a sent form comes back to: the top of the page on a wide window, the panel's own top on a phone.
export const styles = `
& .pform { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--uk-space-6); }
& .pform-words { container-type: inline-size; }
& .pform-words > .uk-heading { font-size: min(var(--uk-heading-xl), 13cqi); overflow-wrap: break-word; hyphens: auto; }
& .pform-words .uk-text { font-size: var(--uk-text-lg); line-height: 1.55; }
& .pform-panel { padding: clamp(20px, 5vw, 40px); border: 1px solid var(--uk-color-line); border-radius: var(--uk-radius-lg); background: var(--uk-color-surface); box-shadow: var(--uk-shadow-raised); }
& .pform-panel > [id] { scroll-margin-top: calc(var(--uk-header-sticky, 0px) + 48px); }
& .pform-panel .uk-select:has(option[value=""]:checked) > select { color: var(--uk-color-text-muted); }
@media (min-width: 901px) {
  & .pform-two { grid-template-columns: minmax(0, 1fr) minmax(0, min(496px, 48%)); grid-template-rows: auto 1fr; gap: 0 clamp(40px, 8vw, 112px); }
  & .pform-two > .pform-words { grid-area: 1 / 1; }
  & .pform-two > .pform-points { grid-area: 2 / 1; }
  & .pform-two > .pform-words + .pform-panel + .pform-points { margin-top: var(--uk-space-6) !important; }
  & .pform-two > .pform-panel { grid-area: 1 / 2 / -1; align-self: start; }
  & .pform-panel > [id] { scroll-margin-top: calc(var(--uk-header-sticky, 0px) + 240px); }
}
`;

export default function PageForm({ t, page, points = [], form_heading, form_name, fields, news, news_label, submit, success, site, ...colours }: Props) {
  const item = page && typeof page === 'object' ? page : null;
  const own = site?.page.kind === 'page' && item?.url === site.page.path;
  const list = points.map((p) => p?.text?.trim()).filter(Boolean);
  const shown = site?.page.kind === 'password' ? [] : formFields(fields);
  const words = !!item && !!(item.title || item.content?.length);
  if (!words && !list.length && !shown.length) return null;
  return (
    <section style={{ padding: 'var(--uk-space-8) 0 var(--uk-section-sm)', ...sectionColours(colours) }}>
      <Container>
        <div className={shown.length && (words || list.length) ? 'pform pform-two' : 'pform'}>
          {words ? (
            <div className="pform-words">
              {item.title ? <Heading level={own ? 1 : 2} size="xl">{item.title}</Heading> : null}
              {item.content?.length ? (
                <div style={{ maxWidth: '48ch', marginTop: 'var(--uk-space-4)', lineHeight: 1.6, color: 'var(--uk-color-text-muted)' }}>
                  <RichText value={item.content} />
                </div>
              ) : null}
            </div>
          ) : null}
          {shown.length ? (
            <div className="pform-panel">
              {form_heading ? <div style={{ marginBottom: 'var(--uk-space-5)' }}><Heading level={2} size="sm">{form_heading}</Heading></div> : null}
              <MessageForm
                site={site} form={form_name || form_heading || item?.title} fields={shown} choose={t('common.choose')} news={news === 'show' ? news_label : undefined} submit={submit} full
                sent={(
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--uk-space-4)' }}>
                    <span style={{ display: 'inline-grid', placeItems: 'center', flex: 'none', width: 40, height: 40, borderRadius: '50%', background: 'var(--uk-color-accent)', color: 'var(--uk-color-on-accent)' }}><Icon name="check" size={22} /></span>
                    <p style={{ margin: 0, fontSize: 'var(--uk-text-lg)', fontWeight: 600, lineHeight: 1.4, color: 'var(--uk-color-heading)' }}>{success || 'Thanks, we got your message.'}</p>
                  </div>
                )}
              />
            </div>
          ) : null}
          {list.length ? (
            <ul className="pform-points" style={{ display: 'grid', alignContent: 'start', gap: 'var(--uk-space-3)', maxWidth: '48ch', margin: 0, padding: 0, listStyle: 'none' }}>
              {list.map((text, i) => (
                <li key={i} style={{ display: 'flex', gap: 'var(--uk-space-3)', lineHeight: 1.5 }}>
                  <span style={{ display: 'grid', flex: 'none', height: 20, marginTop: 2, color: 'var(--uk-color-accent-text, var(--uk-color-accent))' }}><Icon name="check" size={20} /></span>
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </Container>
    </section>
  );
}
