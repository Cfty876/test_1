import { directionCover } from './initiativeDirections.ts';
import type { HelpArea } from './auth.ts';

export const INITIATIVE_COVERS = [
  { id: 'contest', label: 'Конкурсы и награды', area: 'Мероприятия' },
  { id: 'festival', label: 'Фестивали и праздники', area: 'Мероприятия' },
  { id: 'volunteers', label: 'Волонтёры и команда', area: 'Волонтёрство' },
  { id: 'sport', label: 'Спорт и турниры', area: 'Мероприятия' },
  { id: 'tourism', label: 'Походы и маршруты', area: 'Мероприятия' },
  { id: 'concert', label: 'Музыка и сцена', area: 'Мероприятия' },
  { id: 'workshop', label: 'Творчество и дизайн', area: 'Мероприятия' },
  { id: 'photography', label: 'Фото и медиа', area: 'Медиа' },
  { id: 'education', label: 'Учёба и наука', area: 'Мероприятия' },
  { id: 'coding', label: 'Технологии и IT', area: 'IT' },
  { id: 'animals', label: 'Помощь животным', area: 'Волонтёрство' },
  { id: 'food', label: 'Сбор вещей и продуктов', area: 'Волонтёрство' },
  { id: 'cleanup', label: 'Чистый город', area: 'Волонтёрство' },
  { id: 'planting', label: 'Озеленение', area: 'Волонтёрство' },
  { id: 'recycling', label: 'Раздельный сбор', area: 'Волонтёрство' },
] as const satisfies readonly { id: string; label: string; area: HelpArea }[];

type CoverId = typeof INITIATIVE_COVERS[number]['id'];
const DEFAULTS: Record<HelpArea, CoverId> = {
  Мероприятия: 'festival', Медиа: 'photography', IT: 'coding', Волонтёрство: 'volunteers',
};

// Resolve saved SVG choices at read time. Only current IDs may be submitted.
const legacyCovers = new Map<string, CoverId>([
  ['community', 'festival'], ['elders', 'volunteers'], ['theatre', 'concert'],
  ['running', 'sport'], ['games', 'contest'], ['reading', 'education'],
  ['science', 'education'], ['history', 'education'], ['video', 'photography'],
  ['journalism', 'photography'], ['design', 'workshop'], ['podcast', 'photography'],
  ['robotics', 'coding'], ['apps', 'coding'], ['security', 'coding'],
]);

export function isInitiativeCoverId(value: unknown): value is CoverId {
  return INITIATIVE_COVERS.some(cover => cover.id === value);
}

export function coverImage(id: CoverId) {
  const base = `/illustrations/initiatives/3d/${id}`;
  return {
    thumbnail: `${base}-360.webp`,
    src: `${base}-750.webp`,
    srcSet: `${base}-360.webp 360w, ${base}-750.webp 750w, ${base}-1440.webp 1440w`,
  };
}

/** Editors choose explicitly. Text changes never affect the cover. */
export function initiativeCover({ area, coverId, direction }: { area: string; coverId?: string; direction?: string }) {
  const saved = coverId && (legacyCovers.get(coverId) || coverId);
  const preferred = directionCover(direction) || DEFAULTS[area as HelpArea];
  const id = isInitiativeCoverId(saved) ? saved : isInitiativeCoverId(preferred) ? preferred : 'festival';
  const theme = INITIATIVE_COVERS.find(item => item.id === id)!;
  return { ...theme, ...coverImage(theme.id) };
}
