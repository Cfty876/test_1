import { ArrowUpRight, ArrowRight, Lightbulb, Send, Users, HeartHandshake } from 'lucide-react';
import type { FeaturedInitiative } from '../utils/homepage.ts';
import type { PublicInitiative } from '../utils/publicInitiatives.ts';
import { InitiativeCard } from './InitiativeCard.tsx';

const IDEA_STEPS = [
  { title: 'Предложи идею', text: 'Расскажи, что хочешь изменить.', icon: Lightbulb },
  { title: 'Получи ответ', text: 'Проверь решение по коду заявки.', icon: Send },
  { title: 'Найди команду', text: 'На твою идею смогут откликнуться активисты.', icon: Users },
  { title: 'Действуй вместе', text: 'Выберите дату и распределите задачи.', icon: HeartHandshake },
];
export function HowItWorks({ onStart }: { onStart: () => void }) {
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
    <a className="idea-process-start" href="/?view=form&kind=initiative" onClick={event => { if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; event.preventDefault(); onStart(); }}>Подать инициативу <ArrowRight size={18} aria-hidden="true" /></a>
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
    <div className="home-section-heading"><h2 id="help-title">Нужна команда</h2><a href="/?view=initiatives" className="ideas-all-link" onClick={event => { if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; event.preventDefault(); onCatalog(); }}>Все инициативы <ArrowUpRight size={20} /></a></div>
    {initiatives.length ? <div className="help-grid">{initiatives.map(initiative => <InitiativeCard key={initiative.id} initiative={initiative} editorial helpNeeded={initiative.helpNeeded} onOpen={onDetails} onLike={onLike} liked={likedIds.includes(initiative.id)} liking={Boolean(likingId)} />)}</div>
      : <div className="help-empty"><HeartHandshake size={32} strokeWidth={1.4} /><div><h3>{loadError ? 'Не удалось загрузить подборку' : 'Сейчас нет открытых наборов'}</h3>{loadError && <p>Обнови страницу чуть позже.</p>}</div></div>}
  </section>;
}
