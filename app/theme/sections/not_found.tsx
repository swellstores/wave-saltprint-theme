import type { SiteInfo, Translate } from 'ui-kit';
import { Button, Container, Heading, Icon, Text } from 'ui-kit';

// The page a missing address shows (the 404 page): the merchant's words, a search box (a plain GET form to the search
// page, a search landmark named by its label: the header's search is the page's other one; none while the site has
// nothing to sell yet, site.shop false) and a link back to the store's home page, which isn't called a store then.
export const schema = {
  label: 'Page not found',
  fields: [
    { id: 'heading', type: 'text', label: 'Heading', retired: true },
    { id: 'text', type: 'textarea', label: 'Text', retired: true },
    { id: 'search_label', type: 'text', label: 'Search field label', retired: true },
    { id: 'search_button', type: 'text', label: 'Search button label', retired: true },
    { id: 'home_label', type: 'text', label: 'Home button label', retired: true },
  ],
} as const;

type Props = { t: Translate; site?: SiteInfo };

// Store text's English (theme/config/language.json not_found)
const USUAL = { text: "The page you were looking for isn't here. Try a search, or go back to the store.", back: "Back to the store" };
const PLAIN = { text: "The page you were looking for isn't here.", back: "Back to the home page" };

export default function NotFound({ t, site }: Props) {
  const search = site?.shop !== false;
  // without a shop: the words that don't speak of a store or its search, unless the merchant wrote or translated the usual
  // ones and not these (as the cookie banner's words, ui-kit consentLabels)
  const say = (key: string, other: string, usual: string, plain: string) => {
    const [is, own] = [t(`not_found.${key}`), t(`not_found.${other}`)];
    return search || (own === plain && is && is !== usual) ? is : own;
  };
  const text = say('text', 'text_no_search', USUAL.text, PLAIN.text);
  const back = say('back', 'back_no_shop', USUAL.back, PLAIN.back) || t('not_found.back');
  return (
    <section style={{ padding: 'var(--uk-section-md) 0' }}>
      <Container width="narrow" align="center">
        {t('not_found.title') ? <Heading level={1} size="xl">{t('not_found.title')}</Heading> : null}
        {text ? <Text size="lg" tone="muted">{text}</Text> : null}
        {search ? <form action="/search" role="search" aria-label={t('search.field') || t('search.search') || undefined} className="uk-focus-within" style={{ display: 'flex', alignItems: 'center', gap: 12, maxWidth: 520, margin: 'var(--uk-space-6) auto 0', padding: 8, paddingInlineStart: 20, borderRadius: 'var(--uk-radius-pill)', background: 'var(--uk-color-surface)', boxShadow: 'var(--uk-shadow-raised)' }}>
          <span style={{ flex: 'none', color: 'var(--uk-color-text-muted)' }}><Icon name="search" size={20} /></span>
          <input
            type="search"
            name="q"
            aria-label={t('search.field') || t('search.search') || undefined}
            data-site-suggest=""
            style={{ flex: 1, minWidth: 0, border: 0, background: 'transparent', font: 'inherit', fontSize: 'var(--uk-text-md)', color: 'var(--uk-color-ink)' }}
          />
          {t('search.search') ? <button type="submit" className="uk-button uk-button--primary">{t('search.search')}</button> : null}
        </form> : null}
        {back ? (
          <div className="uk-cluster" style={{ marginTop: 'var(--uk-space-6)' }}>
            <Button href="/" variant="secondary">{back}</Button>
          </div>
        ) : null}
      </Container>
    </section>
  );
}
