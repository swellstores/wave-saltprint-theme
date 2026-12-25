import type { PostData, Translate } from 'ui-kit';
import { Container, Eyebrow, Heading, Icon, Image, sectionColours } from 'ui-kit';

// The studio and how the work is made: the merchant's steps (a photo, a title and a few words each: sketch, plate,
// proof, edition), numbered in order like frames on a contact sheet. On a wide screen they sit in one row (a strip to
// swipe past four); on a phone they are a strip to swipe. An optional journal post links to the full story. Nothing
// until the merchant adds a step.
export const schema = {
  label: 'Process story',
  fields: [
    { id: 'eyebrow', type: 'text', label: 'Eyebrow', default: 'From the studio' },
    { id: 'heading', type: 'text', label: 'Heading', default: 'How the work is made' },
    { id: 'text', type: 'textarea', label: 'Text' },
    {
      id: 'steps', type: 'list', label: 'Steps, in order', max: 8,
      item: [
        { id: 'image', type: 'image', label: 'Photo' },
        { id: 'title', type: 'text', label: 'Step' },
        { id: 'text', type: 'textarea', label: 'Text' },
      ],
      default: [],
    },
    { id: 'post', type: 'blog_post', label: 'The full story', help: 'A journal post.' },
    { id: 'link_label', type: 'text', label: 'Link to the story', default: 'Read the full story' },
    { id: 'tone', type: 'select', label: 'Background', options: ['page', 'muted', 'dark'], default: 'page' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Props = {
  t: Translate;
  eyebrow?: string; heading?: string; text?: string; steps?: { image?: { url: string; alt?: string; width?: number; height?: number } | null; title?: string; text?: string }[];
  post?: PostData | null; link_label?: string; tone?: string; background_colour?: string; text_colour?: string; accent_colour?: string;
};

export default function ProcessStory(p: Props) {
  const steps = (p.steps ?? []).filter((s) => s && (s.title || s.text || s.image?.url));
  if (!steps.length) return null;
  const paragraphs = String(p.text ?? '').split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);
  const post = p.post && typeof p.post === 'object' && p.post.url ? p.post : null;
  const level = p.heading ? 3 : 2;
  const many = steps.length > 4;
  const photos = steps.some((s) => s.image?.url); // without a photo anywhere, no empty boxes in their place
  return (
    <section className={`ps${p.tone === 'muted' ? ' ps--muted' : p.tone === 'dark' ? ' ps--dark uk-tone--accent' : ''}${many ? ' ps--many' : ''}`} style={{ '--ps-n': String(Math.min(steps.length, 4)), ...sectionColours(p, p.tone === 'dark' ? 'accent' : 'page') }}>
      <Container>
        <div className="ps-head">
          <div>
            {p.eyebrow ? <Eyebrow>{p.eyebrow}</Eyebrow> : null}
            {p.heading ? <Heading size="lg">{p.heading}</Heading> : null}
            {paragraphs.map((x, i) => <p key={i} className="ps-text">{x}</p>)}
          </div>
          {post && p.link_label ? (
            <a className="ps-post" href={post.url}>
              <span>{p.link_label}</span>
              <span className="ps-post-title">{post.title}</span>
              <Icon name="arrow" size={20} />
            </a>
          ) : null}
        </div>
        <ol className="ps-strip">
          {steps.map((s, i) => {
            const img = s.image && s.image.url ? { url: s.image.url, alt: s.image.alt ?? '', width: s.image.width, height: s.image.height } : null;
            return (
              <li key={i} className="ps-frame">
                {photos ? <div className="ps-photo">{img ? <Image image={img} sizes="(max-width: 699px) 78vw, 25vw" /> : <span className="ps-blank" aria-hidden="true" />}</div> : null}
                <p className="ps-num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</p>
                {s.title ? (level === 3 ? <h3 className="ps-title">{s.title}</h3> : <h2 className="ps-title">{s.title}</h2>) : null}
                {s.text ? <p className="ps-desc">{s.text}</p> : null}
              </li>
            );
          })}
        </ol>
      </Container>
    </section>
  );
}

export const styles = `
& .ps { padding: var(--uk-section-md) 0; overflow: hidden; }
& .ps--muted { background: var(--uk-color-muted-bg); }
& .ps-head { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: var(--uk-space-4) var(--uk-space-7); margin-bottom: var(--uk-space-7); }
& .ps-head > * { max-width: 100%; overflow-wrap: anywhere; }
& .ps-head .uk-heading { margin: 0; }
& .ps-text { max-width: 36rem; margin: var(--uk-space-3) 0 0; color: var(--uk-color-text-muted); }
& .ps--dark .ps-text, & .ps--dark .ps-desc, & .ps--dark .ps-num { color: var(--uk-color-on-accent-muted); }
& .ps-post { display: grid; grid-template-columns: minmax(0, 1fr) auto; column-gap: var(--uk-space-3); align-items: center; max-width: 22rem; padding: var(--uk-space-3) 0; border-top: 1px solid currentColor; border-bottom: 1px solid currentColor; color: inherit; text-decoration: none; font-size: var(--uk-text-sm); }
& .ps-post-title { grid-column: 1; font-family: var(--uk-font-heading); font-size: var(--uk-text-lg); font-style: italic; }
& .ps-post .uk-icon { grid-column: 2; grid-row: 1 / span 2; }
& .ps-strip { display: grid; grid-template-columns: repeat(var(--ps-n), minmax(0, 1fr)); gap: clamp(16px, 2.4vw, 36px); margin: 0; padding: 0; list-style: none; }
& .ps--many .ps-strip { grid-template-columns: none; grid-auto-flow: column; grid-auto-columns: calc((100% - 3 * clamp(16px, 2.4vw, 36px)) / 4); overflow-x: auto; scroll-snap-type: x mandatory; padding-bottom: var(--uk-space-3); }
& .ps-frame:only-child { max-width: 26rem; }
& .ps-frame { min-width: 0; scroll-snap-align: start; }
& .ps-photo { aspect-ratio: 4 / 5; overflow: hidden; background: var(--uk-color-tile); }
& .ps--dark .ps-photo { background: color-mix(in srgb, var(--uk-color-on-accent) 10%, transparent); }
& .ps-photo > .uk-image { width: 100%; height: 100%; object-fit: cover; }
& .ps-blank { display: block; width: 100%; height: 100%; }
& .ps-num { margin: var(--uk-space-3) 0 2px; font-size: var(--uk-text-sm); color: var(--uk-color-text-muted); font-variant-numeric: tabular-nums; }
& .ps-title { margin: 0; overflow-wrap: anywhere; font-family: var(--uk-font-heading); font-size: var(--uk-heading-sm); font-weight: 400; line-height: 1.2; color: inherit; }
& .ps-desc { margin: var(--uk-space-1) 0 0; font-size: var(--uk-text-sm); color: var(--uk-color-text-muted); }
@media (max-width: 699px) {
  & .ps { padding: var(--uk-section-sm) 0; }
  & .ps-strip, & .ps--many .ps-strip { grid-template-columns: none; grid-auto-flow: column; grid-auto-columns: 74%; overflow-x: auto; scroll-snap-type: x mandatory; margin: 0 calc(-1 * var(--uk-gutter)); padding: 0 var(--uk-gutter) var(--uk-space-3); scroll-padding: 0 var(--uk-gutter); }
}
`;
