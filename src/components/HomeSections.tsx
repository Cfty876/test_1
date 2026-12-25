import { ArrowRight, ArrowUpRight, Heart, Lightbulb, Send, Users, HeartHandshake } from 'lucide-react';
import type { FeaturedInitiative } from '../utils/homepage.ts';
import type { PublicInitiative } from '../utils/publicInitiatives.ts';
import { InitiativeArt } from './InitiativeArt.tsx';
import { directionLabel } from '../utils/initiativeDirections.ts';
import { authorInitials, initiativeHref } from '../utils/initiativePresentation.ts';

const IDEA_STEPS = [
  { title: 'Предложи идею', text: 'Расскажи, что хочешь изменить.', icon: Lightbulb },
  { title: 'Получи ответ', text: 'Проверь решение по коду заявки.', icon: Send },
  { title: 'Найди команду', text: 'На твою идею смогут откликнуться активисты.', icon: Users },
  { title: 'Действуй вместе', text: 'Выберите дату и распределите задачи.', icon: HeartHandshake },
];
export function HowItWorks() {
  return <section id="how-to-join" tabIndex={-1} className="how-section idea-process home-nav-target" aria-labelledby="how-title">
    <div className="home-section-heading">
      <h2 id="how-title">Как идея становится <span>делом</span></h2>
      <img className="city-tram" src="/brand/city-tram-1536.webp"
        srcSet="/brand/city-tram-768.webp 768w, /brand/city-tram-1536.webp 1536w"
        sizes="(max-width: 760px) 110vw, (min-width: 1300px) 680px, 54vw"
        width={1536} height={518} loading="lazy" decoding="async" alt="" />
    </div>
    <ol className="idea-process-steps">{IDEA_STEPS.map((step, index) => <li key={step.title}>
      <div className="idea-process-index"><span>{String(index + 1).padStart(2, '0')}</span><step.icon size={22} strokeWidth={1.5} aria-hidden="true" /></div>
      <h3>{step.title}</h3><p>{step.text}</p>
    </li>)}</ol>
  </section>;
}

export function HelpWanted({ initiatives, onDetails, loadError, onLike, likedIds, likingId, onCatalog }: {
  initiatives: FeaturedInitiative[];
  onDetails: (initiative: PublicInitiative) => void;
  loadError: boolean;
  onLike: (id: string) => Promise<void>;
  likedIds: string[];
  likingId: string | null;
  onCatalog: () => void;
}) {
  return <section id="need-team" tabIndex={-1} className="help-section editorial-help home-nav-target" aria-labelledby="help-title">
    <div className="home-section-heading"><h2 id="help-title">Нужна <span>команда</span></h2><a href="/?view=initiatives" className="ideas-all-link" onClick={event => { if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; event.preventDefault(); onCatalog(); }}>Все инициативы <ArrowUpRight size={20} aria-hidden="true" /></a></div>
    {initiatives.length ? <div className="team-posters">{initiatives.map(idea => {
      const liked = likedIds.includes(idea.id);
      return <article className="team-poster" key={idea.id}>
        <div className="team-picture">
          <span className="team-topic">{idea.direction ? directionLabel(idea) : idea.area}</span>
          <button type="button" className="team-like" aria-label={`Нравится инициатива «${idea.title}». Отметок — ${idea.likeCount || 0}`}
            aria-pressed={liked} disabled={Boolean(likingId)} onClick={() => void onLike(idea.id)}>
            <Heart size={20} fill={liked ? 'currentColor' : 'none'} aria-hidden="true" />
            <span>{idea.likeCount || 0}</span>
          </button>
          <InitiativeArt initiative={idea} />
          <svg className="team-sketch" viewBox="0 0 360 200" fill="none" aria-hidden="true">
            <path d="M56 90l23 13M49 115l22 2m-11 24 16-9M286 83c12-2 17-11 18-21 1 11 5 17 17 20-11 2-17 9-18 21-1-12-6-17-17-20Z" />
            <path d="M280 144q9 15 18-2t17-1q6 10 14 0" />
          </svg>
        </div>
        <div className="team-content">
          <h3><a href={initiativeHref(idea.id)} onClick={event => {
            if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            onDetails(idea);
          }}>{idea.title}</a></h3>
          <p>{idea.description}</p>
          {idea.helpNeeded && <div className="team-role">
            <Users size={21} aria-hidden="true" />
            <div><span>Кого ищут</span><strong>{idea.helpNeeded}</strong></div>
          </div>}
          <div className="team-foot">
            <span className="team-person"><span aria-hidden="true">{authorInitials(idea.author)}</span>{idea.author}</span>
            <span className="team-more" aria-hidden="true">Подробнее <ArrowRight size={17} /></span>
          </div>
        </div>
      </article>;
    })}</div>
      : <div className="help-empty"><HeartHandshake size={32} strokeWidth={1.4} /><div><h3>{loadError ? 'Не удалось загрузить подборку' : 'Сейчас нет открытых наборов'}</h3>{loadError && <p>Обнови страницу чуть позже.</p>}</div></div>}
  </section>;
}
