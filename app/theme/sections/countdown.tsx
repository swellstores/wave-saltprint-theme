import type { SiteInfo } from 'ui-kit';
import { Button, Container, Countdown, countdownEnd, Heading, RichText, Section, sectionColours, Text } from 'ui-kit';

// A countdown to a day and time on the store's clocks (its time zone, Settings › General in Swell): a sale that ends, a
// launch, on any page, the password page too. The time left is right as the page is painted, also on a page a cache kept,
// and goes on by itself (ui-kit Countdown). When it ends the merchant's message takes the place of it all, or the section
// is gone. Until then the message is in the page too, hidden, so a page a cache kept past the end shows it.
// Without an end date it shows nothing: no countdown is made up.
export const schema = {
  label: 'Countdown',
  icon: 'calendar',
  fields: [
    { id: 'heading', type: 'text', label: 'Heading', default: 'Sale ends in' },
    { id: 'text', type: 'textarea', label: 'Text' },
    { id: 'ends_at', type: 'datetime', label: 'End date' },
    { id: 'button_label', type: 'text', label: 'Button label' },
    { id: 'button_href', type: 'url', label: 'Button link' },
    { id: 'after', type: 'select', label: 'After it ends', options: ['show_message', 'hide_section'], default: 'show_message' },
    { id: 'message', type: 'richtext', label: 'Message', help: 'Shows once the countdown has ended.', default: '<p>This sale has ended.</p>' },
    { id: 'tone', type: 'select', label: 'Background', help: 'Used when Background color is empty.', options: ['page', 'muted', 'accent'], default: 'page' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Props = {
  site?: SiteInfo; heading?: string; text?: string; ends_at?: string | null; button_label?: string; button_href?: string; after?: string; message?: string; tone?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};

export default function CountdownSection({ site, heading, text, ends_at, button_label, button_href, after, message, tone, ...colours }: Props) {
  const end = countdownEnd(ends_at, site);
  const said = after !== 'hide_section' && !!message;
  if (!end || (end.ended && !said)) return null;
  const accent = tone === 'accent' && !colours.background_colour;
  return (
    <div data-site-until={said ? undefined : end.at}>
      <Section tone={colours.background_colour ? 'default' : accent ? 'accent' : tone === 'muted' ? 'muted' : 'default'} style={{ ...sectionColours(colours, accent ? 'accent' : 'page') }}>
        <Container width="narrow" align="center">
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', alignItems: 'center' }}>
            {end.ended ? null : (
              <div data-site-until={end.at}>
                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', justifyItems: 'center', gap: 'var(--uk-space-5)' }}>
                  {heading || text ? (
                    <div>
                      {heading ? <Heading>{heading}</Heading> : null}
                      {text ? <Text tone="muted">{text}</Text> : null}
                    </div>
                  ) : null}
                  <Countdown end={end.at} site={site} />
                  {button_label ? <Button href={button_href} variant={accent ? 'inverse' : 'primary'}>{button_label}</Button> : null}
                </div>
              </div>
            )}
            {said ? (
              <div role="status">
                <div className="uk-richtext" style={{ fontSize: 'var(--uk-text-lg)' }} data-site-from={end.ended ? undefined : end.at} hidden={!end.ended}><RichText value={message} /></div>
              </div>
            ) : null}
          </div>
        </Container>
      </Section>
    </div>
  );
}
