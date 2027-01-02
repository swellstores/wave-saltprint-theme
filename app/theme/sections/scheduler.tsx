import type { Translate } from 'ui-kit';
import { Container, Heading, Scheduler, schedulerLink, Section, sectionColours, Text } from 'ui-kit';

// A booking calendar on the page, from the Calendly, Cal.com or HubSpot link the merchant pastes (ui-kit Scheduler), under
// their own heading and words, with a button that opens it (once it is open, a link to it in a tab of its own). Another site's booking page gets the button alone. Nothing at
// all, the heading included, until there is a link that can be used; the editor says so about one that can't.
export const schema = {
  label: 'Booking calendar',
  icon: 'calendar',
  fields: [
    { id: 'link', type: 'url', label: 'Booking link', help: 'A Calendly, Cal.com or HubSpot link.' },
    { id: 'heading', type: 'text', label: 'Heading', default: 'Pick a time' },
    { id: 'text', type: 'textarea', label: 'Text' },
    { id: 'button_label', type: 'text', label: 'Button label', default: 'Open the calendar' },
    { id: 'width', type: 'select', label: 'Width', options: ['narrow', 'wide'], default: 'narrow' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Props = { t: Translate; link?: string; heading?: string; text?: string; button_label?: string; width?: string; background_colour?: string; text_colour?: string; accent_colour?: string };

export default function SchedulerSection({ t, link, heading, text, button_label, width, ...colours }: Props) {
  const calendar = <Scheduler link={link} title={heading} label={button_label} opened={t('common.new_tab')} />;
  if (!schedulerLink(link)) return calendar; // nothing, or the editor's word about a link that can't be used
  return (
    <Section space="sm" style={{ ...sectionColours(colours) }}>
      <Container width={width === 'wide' ? 'wide' : 'narrow'}>
        {heading ? <Heading level={2} size="lg">{heading}</Heading> : null}
        {text ? <div style={{ marginTop: 'var(--uk-space-3)' }}><Text tone="muted">{text}</Text></div> : null}
        <div style={{ marginTop: heading || text ? 'var(--uk-space-5)' : undefined }}>{calendar}</div>
      </Container>
    </Section>
  );
}
