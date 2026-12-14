import { Video as Player } from 'ui-kit';
import type { ImageData } from 'ui-kit';

// A video in a section that takes blocks, such as the product page's info column (a how-to, an unboxing): a YouTube,
// Vimeo, Wistia, Loom, Vidyard, Dailymotion, TikTok, Streamable or Cloudflare Stream link plays in that provider's
// player, and a video file's address on any site in the browser's own (ui-kit Video). No link, or one that isn't a
// video: nothing.
export const schema = {
  label: 'Video',
  icon: 'video',
  fields: [
    { id: 'video', type: 'url', label: 'Video link', help: 'A YouTube, Vimeo, TikTok, Wistia or Loom link, or a video file.' },
    { id: 'title', type: 'text', label: 'Title', help: 'Read out by screen readers.' },
    { id: 'poster', type: 'image', label: 'Cover photo', help: 'For video files only.' },
    { id: 'ratio', type: 'select', label: 'Shape', options: ['16:9', '4:3', '1:1', '4:5', '9:16'], default: '16:9' },
  ],
} as const;

type Props = { video?: string; title?: string; poster?: ImageData | null; ratio?: '16:9' | '4:3' | '1:1' | '4:5' | '9:16' };

export default function Video({ video, title, poster, ratio = '16:9' }: Props) {
  if (typeof video !== 'string' || !video.trim()) return null;
  return <Player video={video} title={title} poster={poster} ratio={ratio} />;
}
