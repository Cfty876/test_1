export const INITIATIVE_DIRECTIONS = [
  { id: 'education', label: 'Развитие', description: 'Образование, наука, технологии и выбор профессии', hint: 'От клуба робототехники до школы наставников', area: 'IT' },
  { id: 'culture', label: 'Творчество', description: 'Культура, искусство, медиа, дизайн и история города', hint: 'От подкаста о городе до театрального фестиваля', area: 'Мероприятия' },
  { id: 'sport', label: 'Активность', description: 'Спорт, здоровье, туризм, игры и командные события', hint: 'От дворового турнира до похода с командой', area: 'Мероприятия' },
  { id: 'volunteering', label: 'Забота', description: 'Волонтёрство, экология, помощь людям и животным, благоустройство', hint: 'От помощи приюту до озеленения двора', area: 'Волонтёрство' },
] as const;
export type InitiativeDirection = typeof INITIATIVE_DIRECTIONS[number]['id'];
export function isInitiativeDirection(value: unknown): value is InitiativeDirection { return INITIATIVE_DIRECTIONS.some(item => item.id === value); }
export function directionLabel(item: { direction?: string }): string { return INITIATIVE_DIRECTIONS.find(direction => direction.id === item.direction)?.label || 'Направление уточняется'; }
export const DIRECTION_FILTERS = [{ id: 'Все', label: 'Все' }, ...INITIATIVE_DIRECTIONS, { id: 'unspecified', label: 'Без направления' }];
export function matchesDirection(item: { direction?: string }, filter: string) { return filter === 'Все' || filter === 'Все направления' || (filter === 'unspecified' ? !isInitiativeDirection(item.direction) : item.direction === filter); }

export function directionCover(direction: string | undefined): string | undefined { return ({ education: 'education', culture: 'workshop', volunteering: 'volunteers', sport: 'sport' } as Record<string,string>)[direction || '']; }
