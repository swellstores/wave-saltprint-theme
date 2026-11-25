import type { SectionContext, SiteInfo } from 'ui-kit';
import { sectionProduct } from 'ui-kit';

// A work's block: the artist, from the attribute the theme's "Attribute that names the artist" setting names, linked to
// the work's category when the category is the artist (the same name). Nothing without one (a one-artist shop).
export const schema = { label: 'Artist', icon: 'text', fields: [] } as const;

type Props = { site?: SiteInfo; section?: SectionContext };

export default function ArtistName({ site, section }: Props) {
  const item = sectionProduct(section);
  if (!item) return null;
  const setting = site?.theme_settings?.artist_attribute;
  const name = String(typeof setting === 'string' ? setting : 'Artist').split(',')[0].trim().toLowerCase();
  const attribute = name ? (item.attributes ?? []).find((a) => a && a.values.length && (a.name.trim().toLowerCase() === name || a.id.toLowerCase() === name)) : undefined;
  const artist = attribute?.values.join(', ') ?? '';
  if (!artist) return null;
  const linked = !!item.category && item.category.name.trim().toLowerCase() === artist.trim().toLowerCase();
  return (
    <p style={{ margin: 0, fontSize: 'var(--uk-text-md)', fontWeight: 600, color: 'var(--uk-color-ink)' }}>
      {linked ? <a href={item.category?.url} style={{ color: 'inherit', textDecoration: 'underline', textDecorationThickness: 1, textUnderlineOffset: 4 }}>{artist}</a> : artist}
    </p>
  );
}
