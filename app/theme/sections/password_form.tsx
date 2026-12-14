import { useId } from 'react';
import type { SiteInfo, Translate } from 'ui-kit';
import { Container, Heading, NewsletterFields, newsletterOpen, Notice, PasswordForm, safeUrl } from 'ui-kit';

// The storefront's password page (theme/templates/password.json). While the storefront's password protection keeps a
// visitor out, Swell sends them here, and only here: the page brings the store's logo, a heading, the store's message
// (site.password.message, the merchant's words in Swell; this section's own text when the store has none), the password
// form (ui-kit PasswordForm: posts to /password, works without scripts, says when the password was wrong or there were too
// many tries), an optional email sign-up and the store owner's way to the dashboard. Nothing on it may need another
// address of the store (a visitor kept out can load none): no menus, search or cart, so the template hides the header and
// footer groups. The words are Store text (password; newsletter for the sign-up).
export const schema = {
  label: 'Password form',
  fields: [
    { id: 'heading', type: 'text', label: 'Heading', help: 'Leave empty to show "Enter" and the store\'s name.' },
    { id: 'text', type: 'textarea', label: 'Message when the store has none of its own' },
    { id: 'logo', type: 'select', label: 'Logo', options: ['show', 'hide'], default: 'show' },
    { id: 'look', type: 'select', label: 'Look', options: ['card', 'plain'], default: 'card' },
    { id: 'signup', type: 'select', label: 'Email sign-up', options: ['hide', 'show'], default: 'hide' },
    { id: 'owner', type: 'select', label: 'Store owner\'s sign-in link', options: ['show', 'hide'], default: 'show' },
  ],
} as const;

type Props = { t: Translate; site?: SiteInfo; heading?: string; text?: string; logo?: string; look?: string; signup?: string; owner?: string };

export default function PasswordFormSection({ t, site, heading, text, logo: showLogo, look, signup, owner }: Props) {
  const anchor = useId();
  const pw = site?.password;
  const name = site?.store.name ?? '';
  const title = heading || t('password.heading', { store: name });
  const message = pw?.message || text || '';
  const card = look !== 'plain';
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
  return (
    <div className="uk-password" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: card ? 'var(--uk-color-muted-bg)' : 'var(--uk-color-bg)' }}>
      <main style={{ flex: '1 0 auto', display: 'flex', alignItems: 'center', padding: 'clamp(40px, 9vh, 112px) 0' }}>
        <Container width="narrow">
          <div
            style={{
              maxWidth: 460, margin: '0 auto', textAlign: 'center', padding: card ? 'clamp(28px, 6vw, 48px)' : 0, border: card ? '1px solid var(--uk-color-line)' : 0,
              borderRadius: card ? 'var(--uk-radius-lg)' : 0, background: card ? 'var(--uk-color-surface)' : 'transparent',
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
            <div style={{ marginTop: 28 }}>
              <PasswordForm site={site} labels={{ password: t('password.label'), enter: t('password.enter'), wrong: t('password.wrong'), limit: t('password.limit') }} />
            </div>
            {signupShown ? (
              <div id={anchor} style={{ marginTop: 32, paddingTop: 28, borderTop: '1px solid var(--uk-color-line)', textAlign: 'start' }}>
                {t('password.signup_heading') ? <p style={{ margin: '0 0 12px', fontFamily: 'var(--uk-font-heading)', fontSize: 'var(--uk-text-md)', fontWeight: 600, color: 'var(--uk-color-heading)' }}>{t('password.signup_heading')}</p> : null}
                <Notice notice={site?.notice} messages={{ subscribed: t('newsletter.subscribed'), subscribe_failed: t('newsletter.failed') }} />
                <form method="post" action="/newsletter" style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  <NewsletterFields site={site} anchor={anchor} />
                  <input type="email" name="email" required autoComplete="email" aria-label={t('newsletter.email') || undefined} placeholder={t('newsletter.placeholder')} className="uk-input" style={{ flex: '999 1 200px', minWidth: 0 }} />
                  <button type="submit" className="uk-button uk-button--secondary" style={{ flex: '1 0 auto' }}>{t('newsletter.subscribe')}</button>
                </form>
              </div>
            ) : null}
          </div>
        </Container>
      </main>
      {to.admin && t('password.log_in') ? (
        <footer style={{ padding: '20px 0 28px', textAlign: 'center', fontSize: 'var(--uk-text-xs)', color: 'var(--uk-color-text-muted)' }}>
          {t('password.owner')} <a href={to.admin} style={{ color: 'inherit', fontWeight: 600 }}>{t('password.log_in')}</a>
        </footer>
      ) : null}
    </div>
  );
}
