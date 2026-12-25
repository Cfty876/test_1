import { CityPanorama } from './CityPanorama.tsx';
import type { InitiativeDirection } from '../utils/initiativeDirections.ts';
import { COUNCIL_NAME } from '../utils/brand.ts';
import { INITIATIVE_DIRECTIONS } from '../utils/initiativeDirections.ts';
import React, { useEffect, useRef } from 'react';
import { ArrowRight, ArrowUpRight, Mail, Phone } from 'lucide-react';
import type { HelpArea } from './ApplicationFormView.tsx';
import { type PublicInitiative } from '../utils/publicInitiatives.ts';
import type { FeaturedInitiative } from '../utils/homepage.ts';
import { HelpWanted, HowItWorks } from './HomeSections.tsx';
import { type PublicImplementation } from '../utils/implementations.ts';

interface HomeViewProps {
  onOpenInitiative: (initiative: PublicInitiative) => void;
  onCatalog: () => void;
  onActivist: () => void;
  onDirection: (direction: InitiativeDirection) => void;
  onGoToForm: (area?: HelpArea, initiative?: PublicInitiative, implementation?: PublicImplementation) => void;
  likedIds: string[];
  likingId: string | null;
  onLike: (id: string) => Promise<void>;
  featuredInitiatives: FeaturedInitiative[];
  featuredLoadError: boolean;
  onTrack: () => void;
}


export const HomeView: React.FC<HomeViewProps> = ({ onDirection, onOpenInitiative, onCatalog, onActivist, onGoToForm, featuredInitiatives, featuredLoadError, onTrack, likedIds, likingId, onLike }) => {
  const home = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = home.current;
    if (!root || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Nothing is hidden while images or scripts load. Only animate the first entry.
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        entry.target.classList.add('landing-arrived');
      }
    }, { rootMargin: '12px 0px' });
    root.querySelectorAll('.city-tram, .idea-process-steps, .team-poster, .area-card, .city-centre')
      .forEach(element => { if (!element.classList.contains('landing-arrived')) observer.observe(element); });
    return () => observer.disconnect();
  }, [featuredInitiatives]);

  return <div className="platform-home" ref={home}>
    <main className="platform-home-main">
      <section className="home-hero" aria-labelledby="home-title">
        <div className="home-intro">
          <div className="home-copy">
            <h1 id="home-title">Начни перемены <span>в своём городе</span></h1>
            <p>Предложи идею для Екатеринбурга или присоединись к команде.</p>
          </div>
          <div className="home-actions">
            <a href="/?view=form&kind=initiative" onClick={event => { if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; event.preventDefault(); onGoToForm(); }} className="home-participation-action">Подать инициативу <ArrowRight size={23} strokeWidth={1.8} aria-hidden="true" /></a>
            <a href="/?view=form&kind=activist" onClick={event => { if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; event.preventDefault(); onActivist(); }} className="home-participation-action">Стать активистом <ArrowRight size={23} strokeWidth={1.8} aria-hidden="true" /></a>
            <button type="button" className="home-track-link" onClick={onTrack}><span>Проверить заявку</span> <ArrowUpRight size={17} aria-hidden="true" /></button>
          </div>
        </div>
        <CityPanorama />
      </section>

      <HowItWorks />
      <HelpWanted initiatives={featuredInitiatives} loadError={featuredLoadError} onDetails={onOpenInitiative} onLike={onLike} likedIds={likedIds} likingId={likingId} onCatalog={onCatalog} />

      <section id="directions" tabIndex={-1} className="areas-section home-nav-target" aria-labelledby="areas-heading">
        <div className="areas-heading-row">
          <div>
            <h2 id="areas-heading">Направления</h2>
            <p>Выбери направление, чтобы подать инициативу.</p>
          </div>
        </div>
        <div className="area-grid">
          {INITIATIVE_DIRECTIONS.map(area => (
            <button type="button" key={area.id} onClick={() => onDirection(area.id)} className="area-card"
              onPointerDown={event => {
                if (!event.isPrimary || event.button !== 0 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
                const card = event.currentTarget;
                const bounds = card.getBoundingClientRect();
                const wave = card.querySelector<HTMLElement>('.area-wave');
                if (!wave) return;
                wave.style.left = (event.clientX - bounds.left) + 'px';
                wave.style.top = (event.clientY - bounds.top) + 'px';
                wave.getAnimations().forEach(animation => animation.cancel());
                wave.animate([
                  { transform: 'translate(-50%, -50%) scale(.02)', opacity: .20 },
                  { transform: 'translate(-50%, -50%) scale(1)', opacity: 0 },
                ], { duration: 480, easing: 'cubic-bezier(.15,.7,.25,1)' });
              }}>
              <span className="area-wave" aria-hidden="true" />
              <span className="area-art">
                <img
                  src={`/illustrations/directions/${area.id}-960.webp`}
                  srcSet={`/illustrations/directions/${area.id}-384.webp 384w, /illustrations/directions/${area.id}-960.webp 960w`}
                  sizes="auto, (max-width: 900px) 45vw, (max-width: 1300px) 23vw, 285px"
                  alt="" width={960} height={640} loading="lazy" decoding="async"
                />
              </span>
              <span className="area-copy">
                <span className="area-title">{area.label}</span>
                <span className="area-description">{area.description}</span>
              </span>
              <span className="area-arrow" aria-hidden="true"><ArrowUpRight size={20} /></span>
            </button>
          ))}
        </div>
      </section>

      <section id="questions" tabIndex={-1} className="home-faq home-nav-target" aria-labelledby="home-faq-title"><div><h2 id="home-faq-title">Вопросы и ответы</h2></div><div className="home-faq-list">
        <details><summary>Нужен ли аккаунт?</summary><p>Нет. Сохрани код заявки, чтобы узнать решение, исправить или отозвать заявку.</p></details>
        <details><summary>Где узнать решение?</summary><p>Введи код заявки, чтобы увидеть ответ команды.</p><button type="button" onClick={onTrack}>Проверить заявку <ArrowUpRight size={14} /></button></details>
        <details><summary>Что даёт одобрение?</summary><p>Идея попадёт в каталог, а анкета активиста — в закрытую базу. Сроки и ресурсы проекта согласуем отдельно.</p></details>
        <details><summary>Кто увидит мои данные?</summary><p>В каталоге видны имя автора и описание. Контакты доступны только команде, поэтому не добавляй их в описание.</p></details>
      </div></section>

      <img className="city-centre" src="/brand/city-centre-1536.webp"
        srcSet="/brand/city-centre-768.webp 768w, /brand/city-centre-1536.webp 1536w"
        sizes="(max-width: 760px) 138vw, (min-width: 1300px) 1200px, 92vw"
        width={1536} height={500} loading="lazy" decoding="async" alt="" />
      <footer id="contacts" tabIndex={-1} className="home-footer home-nav-target" aria-label="Информация о Движении Первых и контакты">
        <div className="footer-main">
          <section className="footer-about">
            <div className="footer-brandline">
              <img src="/brand/movement-logo.svg" alt="" className="footer-logo" />
              <div>
                <strong>{COUNCIL_NAME}</strong>
                <span>Движение Первых · Свердловская область</span>
              </div>
            </div>
            <a className="footer-official-link" href="https://будьвдвижении.рф" target="_blank" rel="noreferrer">
              Сайт Движения Первых <ArrowUpRight size={14} />
            </a>
          </section>

          <section className="footer-contact" aria-labelledby="footer-contact-title">
            <h2 id="footer-contact-title">Контакты</h2>
            <a href="mailto:r66@pervye.ru"><Mail size={16} /><span>r66@pervye.ru</span></a>
            <p>Служба заботы Движения Первых</p>
            <a href="tel:88003336311"><Phone size={16} /><span>8 800 333-63-11<small>По России · будни, 7:00–21:00 МСК</small></span></a>
            <a href="tel:84955653010"><Phone size={16} /><span>+7 495 565-30-10<small>Москва и Московская область</small></span></a>
            <a href="mailto:zabota@pervye.ru"><Mail size={16} /><span>zabota@pervye.ru</span></a>
          </section>

          <section className="footer-social" aria-labelledby="footer-social-title">
            <h2 id="footer-social-title">Сообщества</h2>

            <div className="footer-social-links">
              <a href="https://vk.ru/mypervie96_ekb" target="_blank" rel="noreferrer" aria-label="ВКонтакте Движения Первых Екатеринбурга" title="ВКонтакте · Екатеринбург">
                <img className="movement-social-icon" src="/brand/vk.svg" alt="" /><span>ВКонтакте · Екатеринбург</span><ArrowUpRight size={14} />
              </a>
              <a href="https://max.ru/mypervie96" target="_blank" rel="noreferrer" aria-label="MAX Движения Первых Свердловской области" title="MAX · Свердловская область">
                <img className="movement-social-icon movement-social-max" src="/brand/max-logo.png" alt="" /><span>MAX · область</span><ArrowUpRight size={14} />
              </a>
            </div>
          </section>
        </div>

        <div className="footer-bottom">
          <a href="/documents/2026-11-01/index.html" target="_blank" rel="noopener noreferrer">Документы · тестовая редакция</a>
          <a href="https://xn--90acagbhgpca7c8c7f.xn--p1ai/regional-offices/regionalnoe-otdelenie-sverdlovskoy-oblasti_41/" target="_blank" rel="noreferrer">Об отделении</a>
        </div>
      </footer>
    </main>
  </div>;
};
