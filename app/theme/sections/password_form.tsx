import { useId } from 'react';
import type { ImageData, SiteInfo, Translate } from 'ui-kit';
import { Container, Heading, Image, NewsletterFields, newsletterOpen, Notice, PasswordForm, safeUrl, sectionColours } from 'ui-kit';

// The storefront's password page (theme/templates/password.json). While the storefront's password protection keeps a
// visitor out, Swell sends them here, and only here: the page brings the store's logo, a heading, the store's message
// (site.password.message, the words the merchant set with the password in Swell; this section's own text when there are
// none), an optional email sign-up, the password form (ui-kit PasswordForm: posts to /password, works without scripts, says
// when the password was wrong or there were too many tries) and the store owner's way to the dashboard. Nothing on
// it may need another address of the store (a visitor kept out can load none): no menus, search or cart, so the template
// hides the header and footer groups. The words are Store text (password; newsletter for the sign-up).
//   sign-up     (2026-12-25) before the password, under a line of its own: most visitors of a page that isn't open yet have
//               no password. After a wrong one the password's field has the focus (PasswordForm), so nobody looks for it
//   image       (2026-12-24) the merchant's photo: behind the card, over the whole page; with the plain look beside the
//               form (above it on a phone), so no words ever stand on it. The owner's link goes into the card then
//   colors      the section's own (sectionColours); an error note's words take the text color on a background of its own,
//               where the theme's red may not read
//   height      the whole window; once other sections share the page, what they leave of it (ui-kit.css: the body is a
//               column then), and where the page is no such column (the editor's canvas, a theme's own layout) the window
//               less a band's height
//   two rows    with the sign-up the page has two fields with a button each: they line up, side by side in a wide box and
//               each button under its field in a narrow one. Each button holds the other's words too, unseen, so both are as
//               wide as the longer and a longer word on one of them never breaks the pair
export const schema = {
  label: 'Password form',
  fields: [
    { id: 'heading', type: 'text', label: 'Heading', help: 'Leave empty to show “Enter” and the store’s name.' },
    { id: 'text', type: 'textarea', label: 'Message', help: 'A message set with the password in your dashboard shows instead.' },
    { id: 'logo', type: 'select', label: 'Logo', options: ['show', 'hide'], default: 'show' },
    { id: 'look', type: 'select', label: 'Look', options: ['card', 'plain'], default: 'card' },
    { id: 'image', type: 'image', label: 'Image', help: 'Fills the page behind the card. With the plain look, it stands beside the form.' },
    { id: 'signup', type: 'select', label: 'Email sign-up', options: ['hide', 'show'], default: 'hide' },
    { id: 'owner', type: 'select', label: 'Store owner’s sign-in link', options: ['show', 'hide'], default: 'show' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

export const styles = `
@supports (height: 100svh) { & .uk-password { --uk-password-height: 100svh; } }
&:has(~ [data-section]) .uk-password { --uk-password-height: calc(100vh - 240px); }
&:nth-child(n + 2 of [data-section]) .uk-password { --uk-password-height: calc(100vh - 240px); }
& .uk-password--own .uk-notice--error { color: var(--uk-color-ink); }
& .uk-password-two { container-type: inline-size; --uk-password-field: 170px; --uk-password-button: 150px; }
@container (max-width: 350px) { & .uk-password-two form { --uk-password-field: 100%; } }
& .uk-password-two button { display: grid; gap: 0; align-content: center; justify-items: center; }
& .uk-password-two button::after { content: attr(data-beside); height: 0; overflow: hidden; visibility: hidden; }
& .uk-password-photo { position: absolute; inset: 0; border-radius: 0; }
@media (min-width: 900px) {
  & .uk-password--beside { padding-inline-start: 50%; }
  & .uk-password--beside .uk-password-photo { inset-inline-end: 50%; }
}
@media (max-width: 899px) {
  & .uk-password--beside .uk-password-photo { position: relative; flex: none; height: clamp(160px, 34vh, 420px); }
}
`;

type Props = {
  t: Translate; site?: SiteInfo; heading?: string; text?: string; logo?: string; look?: string; image?: ImageData | null; signup?: string; owner?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};

export default function PasswordFormSection({ t, site, heading, text, logo: showLogo, look, image, signup, owner, ...colours }: Props) {
  const anchor = useId();
  const pw = site?.password;
  const name = site?.store.name ?? '';
  const title = heading || t('password.heading', { store: name });
  const message = pw?.message || text || '';
  const card = look !== 'plain';
  const photo = image && typeof image === 'object' && image.url ? image : null;
  const logo = showLogo !== 'hide' ? site?.brand.logo ?? null : null;
  const width = site?.brand.logo_width ?? null;
  // the store's CDN resizes: twice the shown width, for sharp screens; the upload's own size, when known, for its shape
  const mark = logo ? {
    src: logo.url.startsWith('https://cdn.swell.store/') && !logo.url.includes('?') ? `${logo.url}?width=${(width ?? 160) * 2}` : logo.url,
    w: logo.width && logo.height ? (width ?? Math.round((48 * logo.width) / logo.height)) : undefined,
    h: logo.width && logo.height ? (width ? Math.round((width * logo.height) / logo.width) : 48) : undefined,
  } : null;
  const to = { admin: owner !== 'hide' ? safeUrl(pw?.admin_url ?? undefined) : undefined };
  const signupShown = signup === 'show' && newsletterOpen(site);
  const ownerLink = to.admin && t('password.log_in') ? (
    <p style={{ margin: 0, textAlign: 'center', fontSize: 'var(--uk-text-xs)', color: 'var(--uk-color-text-muted)' }}>
      {t('password.owner')} <a href={to.admin} style={{ color: 'inherit', fontWeight: 600 }}>{t('password.log_in')}</a>
    </p>
  ) : null;
  return (
    <div
      className={`uk-password${photo && !card ? ' uk-password--beside' : ''}${colours.background_colour ? ' uk-password--own' : ''}`}
      style={{
        position: 'relative', display: 'flex', flexDirection: 'column', minHeight: 'var(--uk-password-height, 100vh)', background: card ? 'var(--uk-color-muted-bg)' : 'var(--uk-color-bg)',
        ...sectionColours(colours),
      }}
    >
      {photo ? <div className="uk-media uk-password-photo"><Image image={{ ...photo, alt: photo.alt ?? '' }} sizes={card ? '100vw' : '(min-width: 900px) 50vw, 100vw'} priority /></div> : null}
      <main style={{ position: 'relative', flex: '1 0 auto', display: 'flex', alignItems: 'center', padding: 'clamp(40px, 9vh, 112px) 0' }}>
        <Container width="narrow">
          <div
            className={signupShown ? 'uk-password-two' : undefined}
            style={{
              maxWidth: 460, margin: '0 auto', textAlign: 'center', padding: card ? 'clamp(28px, 6vw, 48px)' : 0, border: card ? '1px solid var(--uk-color-line)' : 0,
              borderRadius: card ? 'var(--uk-radius-lg)' : 0, background: card ? 'var(--uk-color-surface)' : 'transparent', overflowWrap: 'anywhere',
            }}
          >
            {mark ? (
              <img
                src={mark.src} alt={logo?.alt || name} width={mark.w} height={mark.h}
                style={{ display: 'block', width: width ? `min(${width}px, 100%)` : 'auto', maxWidth: '100%', height: 'auto', maxHeight: 64, margin: '0 auto 24px', objectFit: 'contain' }}
              />
            ) : null}
            {title ? <Heading level={1} size="md">{title}</Heading> : null}
            {message ? <p style={{ margin: '12px 0 0', fontSize: 'var(--uk-text-md)', lineHeight: 1.6, color: 'var(--uk-color-text-muted)', whiteSpace: 'pre-line' }}>{message}</p> : null}
            {signupShown ? (
              <div id={anchor} style={{ marginTop: 28, textAlign: 'start' }}>
                {t('password.signup_heading') ? <p style={{ margin: '0 0 12px', fontFamily: 'var(--uk-font-heading)', fontSize: 'var(--uk-text-md)', fontWeight: 600, color: 'var(--uk-color-heading)' }}>{t('password.signup_heading')}</p> : null}
                <Notice notice={site?.notice} messages={{ subscribed: t('newsletter.subscribed'), subscribe_failed: t('newsletter.failed') }} />
                <form method="post" action="/newsletter" style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  <NewsletterFields site={site} anchor={anchor} />
                  <input type="email" name="email" required autoComplete="email" aria-label={t('newsletter.email') || undefined} placeholder={t('newsletter.placeholder')} className="uk-input" style={{ flex: '999 1 var(--uk-password-field, 200px)', minWidth: 0 }} />
                  <button type="submit" className="uk-button uk-button--secondary" data-beside={t('password.enter') || undefined} style={{ flex: '1 0 auto', minWidth: 'var(--uk-password-button, 0px)' }}>{t('newsletter.subscribe')}</button>
                </form>
              </div>
            ) : null}
            <div style={{ marginTop: signupShown ? 32 : 28, paddingTop: signupShown ? 28 : 0, borderTop: signupShown ? '1px solid var(--uk-color-line)' : 0 }}>
              <PasswordForm site={site} labels={{ password: t('password.label'), enter: t('password.enter'), wrong: t('password.wrong'), limit: t('password.limit'), beside: signupShown ? t('newsletter.subscribe') : undefined }} />
            </div>
            {photo && card && ownerLink ? <div style={{ marginTop: 28 }}>{ownerLink}</div> : null}
          </div>
        </Container>
      </main>
      {ownerLink && !(photo && card) ? <footer style={{ position: 'relative', padding: '20px 0 28px' }}>{ownerLink}</footer> : null}
    </div>
  );
}
