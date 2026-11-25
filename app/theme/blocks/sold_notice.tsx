import type { SectionContext, SiteInfo, Translate } from 'ui-kit';
import { safeUrl, sectionProduct } from 'ui-kit';

// A work's block, shown only once it has sold: the gallery's red dot with "Sold" (a one-of-a-kind work) or "Sold out"
// (an edition), the edition under it, and "Ask about similar work", an email to the store (the theme's setting of that
// name, on unless turned off). While it shows, the section hides the price and buying blocks. Nothing before it sells.
export const schema = { label: 'Sold notice', icon: 'tag', fields: [] } as const;

type Props = { t: Translate; site?: SiteInfo; section?: SectionContext };

export default function SoldNotice({ t, site, section }: Props) {
  const item = sectionProduct(section);
  if (!item || !item.price || item.available) return null;
  const ts = site?.theme_settings ?? {};
  const name = String(typeof ts.edition_attribute === 'string' ? ts.edition_attribute : 'Edition size').split(',')[0].trim().toLowerCase();
  const raw = name ? (item.attributes ?? []).find((x) => x && x.values.length && (x.name.trim().toLowerCase() === name || x.id.toLowerCase() === name))?.values.join(', ') ?? '' : '';
  // the edition's words as the Edition block says them (no count left on a sold work)
  const digits = /^\D*(\d[\d,. ]*)/.exec(raw);
  const size = digits ? Number.parseInt(digits[1].replace(/\D/g, ''), 10) : NaN;
  const edition = !raw ? '' : !Number.isFinite(size) || size < 1 ? raw : size === 1 ? t('artwork.unique') || raw
    : /^\s*\d[\d,. ]*\s*$/.test(raw) ? t('artwork.edition_of', { size }) || raw : raw;
  // a one-of-a-kind work (an edition of one, or no edition and nothing to choose) has "sold"; an edition is "sold out"
  const unique = /^\D*1\D*$/.test(raw) || (!raw && !(item.options ?? []).some((o) => o.variant));
  const word = (unique ? t('artwork.sold') : '') || t('product.sold_out');
  const ask = { href: ts.sold_enquiry !== false && site?.store.support_email ? safeUrl(`mailto:${site.store.support_email}?subject=${encodeURIComponent(item.name)}`) : undefined };
  return (
    <div style={{ display: 'grid', justifyItems: 'start', gap: 'var(--uk-space-3)', padding: 'var(--uk-space-4) 0', borderTop: '1px solid var(--uk-color-line)', borderBottom: '1px solid var(--uk-color-line)' }}>
      <p style={{ display: 'inline-flex', alignItems: 'center', gap: 8, margin: 0, fontSize: 'var(--uk-text-lg)', fontWeight: 600 }}>
        <i aria-hidden="true" style={{ display: 'inline-block', width: 10, height: 10, borderRadius: '50%', background: 'var(--uk-color-highlight)' }} />
        {word}
      </p>
      {edition ? <p style={{ margin: 0, fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)' }}>{edition}</p> : null}
      {ask.href && t('artwork.ask') ? <a className="uk-button uk-button--secondary" href={ask.href}>{t('artwork.ask')}</a> : null}
    </div>
  );
}
