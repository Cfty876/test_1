import type { InitiativeDirection } from '../utils/initiativeDirections.ts';
import { COUNCIL_NAME } from '../utils/brand.ts';
import { INITIATIVE_DIRECTIONS } from '../utils/initiativeDirections.ts';
import React from 'react';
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
  onOpenLogin: () => void;
  featuredInitiatives: FeaturedInitiative[];
  featuredLoadError: boolean;
  onTrack: () => void;
}


export const HomeView: React.FC<HomeViewProps> = ({ onDirection, onOpenInitiative, onCatalog, onActivist, onGoToForm, onOpenLogin, featuredInitiatives, featuredLoadError, onTrack, likedIds, likingId, onLike }) => {
  return <div className="platform-home">
    <main className="platform-home-main">
      <section className="home-hero" aria-labelledby="home-title">
        <div className="home-copy">
          <h1 id="home-title">Начни перемены <span>в своём городе</span></h1>
          <p>Предложи идею для Екатеринбурга или присоединись к команде.</p>
        </div>
        <div className="home-actions">
          <a href="/?view=form&kind=initiative" onClick={event => { if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; event.preventDefault(); onGoToForm(); }} className="home-participation-action">Предложить идею <ArrowRight size={19} /></a>
          <a href="/?view=form&kind=activist" onClick={event => { if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; event.preventDefault(); onActivist(); }} className="home-participation-action">Стать активистом <ArrowRight size={19} /></a>
          <button type="button" className="home-track-link" onClick={onTrack}>Проверить заявку <ArrowUpRight size={16} /></button>
        </div>

        <div className="home-art">
          <img
            src="/brand/landing-1920.jpg"
            srcSet="/brand/landing-1280.jpg 1280w, /brand/landing-1920.jpg 1920w"
            sizes="(max-width: 700px) 152vw, (min-width: 1400px) 1400px, 100vw"
            width="1920" height="1080" alt="Первые" fetchPriority="high"
          />
        </div>
      </section>

      <HowItWorks onStart={() => onGoToForm()} />
      <HelpWanted initiatives={featuredInitiatives} loadError={featuredLoadError} onDetails={onOpenInitiative} onLike={onLike} likedIds={likedIds} likingId={likingId} onCatalog={onCatalog} />

      <section id="directions" tabIndex={-1} className="areas-section home-nav-target" aria-labelledby="areas-heading">
        <div className="areas-heading-row">
          <div>
            <h2 id="areas-heading">Направления</h2>
          </div>
        </div>
        <div className="area-grid">
          {INITIATIVE_DIRECTIONS.map(area => (
            <button type="button" key={area.id} onClick={() => onDirection(area.id)} className="area-card">
              <img
                src={`/illustrations/directions/${area.id}-960.webp`}
                srcSet={`/illustrations/directions/${area.id}-384.webp 384w, /illustrations/directions/${area.id}-960.webp 960w`}
                sizes="auto, (max-width: 1030px) 46vw, (max-width: 1300px) 22vw, 282px"
                alt="" width={960} height={640} loading="lazy" decoding="async"
              />
              <span className="area-title">{area.label}<ArrowUpRight size={18} aria-hidden="true" /></span>
              <span className="area-description">{area.description}</span>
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
          <span><a href="https://xn--90acagbhgpca7c8c7f.xn--p1ai/regional-offices/regionalnoe-otdelenie-sverdlovskoy-oblasti_41/" target="_blank" rel="noreferrer">Об отделении</a></span>
          <button type="button" onClick={onOpenLogin}>Для команды <ArrowUpRight size={14} /></button>
          <button type="button" onClick={onTrack}>Моя заявка <ArrowUpRight size={14} /></button>
        </div>
      </footer>
    </main>
  </div>;
};
