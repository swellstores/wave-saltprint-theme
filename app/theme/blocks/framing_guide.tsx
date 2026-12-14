import type { PageData } from 'ui-kit';
import { Icon, RichText } from 'ui-kit';

// A work's block: a content page the merchant picks (sizes and framing) in a closed fold under the page's title.
// Nothing without a page, or one with no content.
export const schema = {
  label: 'Sizes and framing guide',
  icon: 'ruler',
  fields: [
    { id: 'guide', type: 'content_page', label: 'Guide', help: 'A content page.' },
  ],
} as const;

type Props = { guide?: PageData | null };

export default function FramingGuide({ guide }: Props) {
  const page = guide && typeof guide === 'object' && Array.isArray(guide.content) && guide.content.length ? guide : null;
  if (!page) return null;
  return (
    <details className="uk-disclosure">
      <summary>{page.title}<Icon name="chevron" size={16} /></summary>
      <div className="aw-prose aw-guide"><RichText value={page.content} /></div>
    </details>
  );
}
