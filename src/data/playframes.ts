// Builds the Play Frames page from folders: src/assets/playframes/<sport>/<event>/*.jpg
// See src/assets/playframes/README.md for how to add photos.
import type { ImageMetadata } from 'astro';
import { byFileName, titleFromFolder } from './albums';

interface SportInfo {
  title?: string;
  order?: number;
  /** Photo for the sport's tile at the top of the page, as "event-folder/01.jpg". Defaults to the first photo. */
  tile?: string;
  /** Part of the tile photo to keep in view, e.g. "40% 60%". */
  tileFocus?: string;
}

interface EventInfo {
  title?: string;
  /** Place and year, e.g. "Mumbai, 2024". */
  detail?: string;
  order?: number;
  /** Short description per file name. */
  alt?: Record<string, string>;
}

export interface SportPhoto {
  src: ImageMetadata;
  name: string;
  alt: string;
  event: string;
}

export interface Sport {
  slug: string;
  title: string;
  events: { title: string; detail?: string }[];
  photos: SportPhoto[];
  tile: { src: ImageMetadata; focus: string };
}

const images = import.meta.glob<{ default: ImageMetadata }>(
  '../assets/playframes/*/*/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}',
  { eager: true },
);
const sportInfo = import.meta.glob<{ default: SportInfo }>('../assets/playframes/*/sport.json', { eager: true });
const eventInfo = import.meta.glob<{ default: EventInfo }>('../assets/playframes/*/*/event.json', { eager: true });

const byOrder = (a: { order?: number; title: string }, b: { order?: number; title: string }) =>
  (a.order ?? 999) - (b.order ?? 999) || a.title.localeCompare(b.title);

export function getSports(): Sport[] {
  const tree = new Map<string, Map<string, { src: ImageMetadata; name: string }[]>>();

  for (const [path, mod] of Object.entries(images)) {
    const [sport, event, name] = path.split('/').slice(-3);
    if (!tree.has(sport)) tree.set(sport, new Map());
    const events = tree.get(sport)!;
    if (!events.has(event)) events.set(event, []);
    events.get(event)!.push({ src: mod.default, name });
  }

  return [...tree]
    .map(([slug, folders]) => {
      const info = sportInfo[`../assets/playframes/${slug}/sport.json`]?.default ?? {};
      const title = info.title ?? titleFromFolder(slug);
      const events = [...folders]
        .map(([folder, photos]) => {
          const event = eventInfo[`../assets/playframes/${slug}/${folder}/event.json`]?.default ?? {};
          return { ...event, title: event.title ?? titleFromFolder(folder), photos: photos.sort(byFileName) };
        })
        .sort(byOrder);

      const tile = images[`../assets/playframes/${slug}/${info.tile}`]?.default ?? events[0].photos[0].src;

      return {
        slug,
        title,
        order: info.order,
        tile: { src: tile, focus: info.tileFocus ?? '50% 50%' },
        events: events.map((event) => ({ title: event.title, detail: event.detail })),
        photos: events.flatMap((event) =>
          event.photos.map((photo) => ({
            ...photo,
            alt: event.alt?.[photo.name] ?? `${title}, ${event.title}`,
            event: event.title,
          })),
        ),
      };
    })
    .sort(byOrder);
}
