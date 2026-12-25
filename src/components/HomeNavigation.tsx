import { InstallAppMenuButton } from './InstallApp.tsx';
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type MouseEvent } from 'react';
import { CircleUserRound, Menu, X } from 'lucide-react';
import { ModalDialog } from './ModalDialog.tsx';
import type { HelpArea } from '../utils/auth.ts';

const LINKS = [
  { id: 'how-to-join', label: 'Как участвовать' },
  { id: 'need-team', label: 'Нужна команда' },
  { id: 'directions', label: 'Направления' },
  { id: 'questions', label: 'Вопросы и ответы' },
  { id: 'contacts', label: 'Контакты' },
] as const;

interface Props { brand: ReactNode; signedIn: boolean; onLogin: () => void; onStart: (area?: HelpArea) => void; onTrack: () => void; onHome: () => void; onIdeas: () => void; isHome: boolean; onHomeSection: (id: string) => void }

export function HomeNavigation({ brand, signedIn, onLogin, onStart, onTrack, onHome, onIdeas, isHome, onHomeSection }: Props) {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const closeTimer = useRef<number | null>(null);
  const actionFrame = useRef(0);
  const [activeId, setActiveId] = useState('');
  const toggle = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    const trigger = toggle.current;
    const close = closeButton.current;
    if (!open || !trigger || !close) return;
    const align = () => {
      const { left, top } = trigger.getBoundingClientRect();
      close.style.left = left + 'px';
      close.style.top = top + 'px';
    };
    align();
    const observer = new ResizeObserver(align);
    observer.observe(trigger.parentElement ?? trigger);
    window.addEventListener('resize', align);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', align);
    };
  }, [open]);

  useEffect(() => () => { if (closeTimer.current !== null) window.clearTimeout(closeTimer.current); cancelAnimationFrame(actionFrame.current); }, []);

  function openMenu() {
    // The page stays still while the drawer is open.
    let current = '';
    if (isHome) {
      const header = document.querySelector('.platform-topbar')?.getBoundingClientRect().bottom ?? 0;
      for (const { id } of LINKS) {
        const section = document.getElementById(id);
        if (section && section.getBoundingClientRect().top <= header + 55) current = id;
      }
      if (window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3) current = 'contacts';
    }
    setActiveId(current);
    setOpen(true);
  }

  useEffect(() => {
    if (!isHome) return;
    let frame = 0;
    const restoreAnchor = () => {
      const id = window.location.hash.slice(1);
      if (!LINKS.some(link => link.id === id)) return;
      frame = requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'start', behavior: 'instant' }));
    };
    restoreAnchor();
    window.addEventListener('hashchange', restoreAnchor);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('hashchange', restoreAnchor); };
  }, [isHome]);

  function closeMenu(after?: () => void) {
    if (closeTimer.current !== null) return;
    if (!open) { after?.(); return; }
    setClosing(true);
    closeTimer.current = window.setTimeout(() => {
      closeTimer.current = null; setOpen(false); setClosing(false);
      if (after) actionFrame.current = requestAnimationFrame(after);
    }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 180);
  }

  function navigate(event: MouseEvent<HTMLAnchorElement>, id: string) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = document.getElementById(id);
    event.preventDefault();
    if (!target || !isHome) { closeMenu(() => onHomeSection(id)); return; }
    closeMenu(() => {
      const url = new URL(window.location.href); url.hash = id;
      if (url.href !== window.location.href) window.history.pushState({ ...window.history.state, platformView: 'home' }, '', url);
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    });
  }
  function goHome(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    closeMenu(() => { onHome(); window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }); });
  }

  function ideasLink() {
    return <a href="/?view=initiatives" aria-current={!isHome ? 'page' : undefined} onClick={event => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      closeMenu(onIdeas);
    }}>Инициативы</a>;
  }

  return <>
    {brand}
    <button type="button" className="home-nav-login-icon" aria-label={signedIn ? 'Открыть личный кабинет' : 'Войти в личный кабинет'} onClick={onLogin}>
      <CircleUserRound size={18} strokeWidth={1.8} aria-hidden="true" />
      {signedIn ? 'Кабинет' : 'Войти'}
    </button>
    <button ref={toggle} type="button" className="home-nav-toggle" aria-label="Открыть меню" aria-haspopup="dialog"
      aria-expanded={open} aria-controls={open ? 'home-full-menu' : undefined} onClick={openMenu}>
      <Menu size={21} aria-hidden="true" />
    </button>
    {open && <ModalDialog preserveScroll labelledBy="home-menu-title" className={closing ? 'home-menu-dialog is-closing' : 'home-menu-dialog'} onClose={() => closeMenu()} busy={closing}>
      <div id="home-full-menu" className="home-menu-surface">
        <h2 id="home-menu-title" className="sr-only">Меню Первика</h2>
        <button ref={closeButton} type="button" className="home-menu-close" aria-label="Закрыть меню" onClick={() => closeMenu()}>
          <X size={21} aria-hidden="true" />
        </button>
        <a href="/" className="home-menu-brand" onClick={goHome}>
          <img src="/brand/ekb-council-logo.svg" alt="Первик — на главную" width="160" height="148" />
        </a>
        <nav className="home-menu-links" aria-label="Разделы сайта">
          {ideasLink()}
          {LINKS.map(({id, label}) => <a key={id} href={`/#${id}`} aria-current={activeId === id ? 'location' : undefined} onClick={event => navigate(event, id)}>{label}</a>)}
        </nav>
        <nav className="home-menu-actions" aria-label="Заявки">
          <button type="button" onClick={() => closeMenu(() => onStart())}>Подать инициативу</button>
          <a href="/?view=form&kind=activist">Стать активистом</a>
          <button type="button" onClick={() => closeMenu(onTrack)}>Проверить заявку</button>
        </nav>
        <InstallAppMenuButton />
      </div>
    </ModalDialog>}
  </>;
}
