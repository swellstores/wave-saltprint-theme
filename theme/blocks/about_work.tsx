import type { SectionContext, Translate } from 'ui-kit';
import { Icon, RichText, sectionProduct } from 'ui-kit';

// A work's block: its description from the store under "About the work", open at first unless folded. Nothing without
// one.
export const schema = {
  label: 'About the work',
  icon: 'text',
  fields: [
    { id: 'open', type: 'select', label: 'At first', options: ['open', 'folded'], default: 'open' },
  ],
} as const;

type Props = { t: Translate; section?: SectionContext; open?: string };

export default function AboutWork({ t, section, open }: Props) {
  const item = sectionProduct(section);
  if (!item?.description.length || !t('artwork.about')) return null;
  return (
    <details className="uk-disclosure" open={open !== 'folded'}>
      <summary>{t('artwork.about')}<Icon name="chevron" size={16} /></summary>
      <div className="aw-prose"><RichText value={item.description} /></div>
    </details>
  );
}
