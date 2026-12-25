import { Container, Eyebrow, Heading, sectionColours, Text, Video } from 'ui-kit';
import type { ImageData } from 'ui-kit';

// Videos from any platform, from the links the merchant pastes (ui-kit Video): YouTube, Vimeo, Wistia, Loom, Vidyard,
// Dailymotion, TikTok, Streamable and Cloudflare Stream links play in that provider's player, and an .mp4, .webm or
// other video file's address on any site plays in the browser's own. Up to four, side by side on wider screens, under
// the merchant's own heading and words. A link that isn't a video shows nothing; a new section has no video and shows
// nothing until the merchant pastes one.
export const schema = {
  label: 'Video',
  icon: 'video',
  fields: [
    { id: 'eyebrow', type: 'text', label: 'Eyebrow' },
    { id: 'heading', type: 'text', label: 'Heading' },
    { id: 'text', type: 'textarea', label: 'Text' },
    {
      id: 'videos', type: 'list', label: 'Videos', max: 4,
      item: [
        { id: 'video', type: 'url', label: 'Video link', help: 'A YouTube, Vimeo, TikTok, Wistia or Loom link, or a video file.' },
        { id: 'title', type: 'text', label: 'Title', help: 'Read out by screen readers.' },
        { id: 'poster', type: 'image', label: 'Cover photo', help: 'For video files only.' },
      ],
      default: [],
    },
    { id: 'ratio', type: 'select', label: 'Shape', options: ['16:9', '4:3', '1:1', '4:5', '9:16'], default: '16:9' },
    { id: 'width', type: 'select', label: 'Width', options: ['wide', 'narrow'], default: 'wide' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Props = {
  eyebrow?: string; heading?: string; text?: string; videos?: { video?: string; title?: string; poster?: ImageData | null }[];
  ratio?: '16:9' | '4:3' | '1:1' | '4:5' | '9:16'; width?: 'wide' | 'narrow'; background_colour?: string; text_colour?: string; accent_colour?: string;
};

export default function VideoSection({ eyebrow, heading, text, videos = [], ratio = '16:9', width = 'wide', ...colours }: Props) {
  const shown = videos.filter((v) => v && typeof v.video === 'string' && v.video.trim());
  if (!shown.length && !heading && !text) return null;
  // Upright videos sit narrower, so a 9:16 clip never fills a desktop screen's height: all in one row, each at most 360
  // px wide, two to a row where they'd be under 200. The others: two to a row (four are two rows), three in one.
  const n = shown.length;
  const upright = ratio === '9:16' || ratio === '4:5';
  const least = upright ? `max(200px, (100% - ${n - 1} * var(--uk-space-5)) / ${n} - 1px)` : `${n === 3 && width !== 'narrow' ? 300 : 420}px`;
  const columns = n > 1 ? `repeat(auto-fit, minmax(min(100%, ${least}), 1fr))` : 'minmax(0, 1fr)';
  return (
    <section style={{ padding: 'var(--uk-section-md) 0', ...sectionColours(colours) }}>
      <Container width={width === 'narrow' ? 'narrow' : 'wide'}>
        {eyebrow || heading || text ? (
          <div style={{ maxWidth: 720, marginBottom: shown.length ? 'var(--uk-space-6)' : 0 }}>
            {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
            {heading ? <Heading>{heading}</Heading> : null}
            {text ? <Text tone="muted">{text}</Text> : null}
          </div>
        ) : null}
        {shown.length ? (
          <div style={{ display: 'grid', gridTemplateColumns: columns, gap: 'var(--uk-space-5)', maxWidth: upright ? `calc(${n} * 360px + ${n - 1} * var(--uk-space-5))` : undefined, marginInline: 'auto' }}>
            {shown.map((v, i) => (
              <Video key={i} video={v.video} title={v.title || heading || undefined} poster={v.poster} ratio={ratio} />
            ))}
          </div>
        ) : null}
      </Container>
    </section>
  );
}
