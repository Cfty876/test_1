import type { PublicInitiative } from '../utils/publicInitiatives.ts';
import { initiativeCover } from '../utils/initiativeCovers.ts';

/** One stable thematic illustration in the preview and the full initiative page. */
export function InitiativeArt({ initiative, large = false }: {
  initiative: Pick<PublicInitiative, 'area' | 'coverId' | 'direction'>;
  large?: boolean;
}) {
  const cover = initiativeCover(initiative);
  return <div className={`idea-art idea-art-thematic${large ? ' idea-art-large' : ''}`} data-cover={cover.id} aria-hidden="true">
    <img
      src={cover.src} srcSet={cover.srcSet}
      sizes={large ? '(max-width: 760px) 100vw, (max-width: 1280px) 68vw, 900px' : 'auto, (max-width: 640px) 100vw, (max-width: 960px) 50vw, 420px'}
      alt="" width={750} height={450} loading={large ? 'eager' : 'lazy'}
      decoding="async" fetchPriority={large ? 'high' : 'auto'}
    />
  </div>;
}
