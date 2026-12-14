import type { IconName } from 'ui-kit';
import { Icon } from 'ui-kit';

// A work's block: the merchant's service lines (shipping, framing, returns), each with an icon. Only what the merchant
// writes; nothing without any.
export const schema = {
  label: 'Service lines',
  icon: 'truck',
  fields: [
    {
      id: 'promises', type: 'list', label: 'Service lines', help: 'For example, shipping, framing and returns.', max: 4,
      item: [
        { id: 'icon', type: 'select', label: 'Icon', options: ['box', 'truck', 'clock', 'return', 'shield', 'check', 'ruler', 'gift'], default: 'check' },
        { id: 'text', type: 'text', label: 'Text' },
      ],
      default: [],
    },
  ],
} as const;

type Props = { promises?: { icon?: string; text?: string }[] };

const ICONS = ['box', 'truck', 'clock', 'return', 'shield', 'check', 'ruler', 'gift'];

export default function ServiceLines({ promises }: Props) {
  const list = (promises ?? []).filter((x) => x && x.text);
  if (!list.length) return null;
  return (
    <ul className="aw-promises">
      {list.map((x, i) => <li key={i}><Icon name={(ICONS.includes(x.icon ?? '') ? x.icon : 'check') as IconName} size={18} />{x.text}</li>)}
    </ul>
  );
}
