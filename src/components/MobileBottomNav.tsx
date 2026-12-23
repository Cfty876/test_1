import { useEffect, useState, type CSSProperties } from 'react';
import { House, Lightbulb, FileText, UserRound } from 'lucide-react';

interface Props { view: string; signedIn: boolean; onHome: () => void; onIdeas: () => void; onTrack: () => void; onCabinet: () => void }
export function MobileBottomNav({ view, signedIn, onHome, onIdeas, onTrack, onCabinet }: Props) {
  const [editing, setEditing] = useState(false);
  useEffect(() => {
    const sync = () => setEditing(document.activeElement instanceof Element && document.activeElement.matches('input:not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]), textarea, select, [contenteditable="true"]'));
    document.addEventListener('focusin', sync);
    document.addEventListener('focusout', sync);
    return () => { document.removeEventListener('focusin', sync); document.removeEventListener('focusout', sync); };
  }, []);
  const items = [
    { label: 'Главная', icon: House, action: onHome, active: view === 'home' },
    { label: 'Идеи', icon: Lightbulb, action: onIdeas, active: view === 'initiatives' || view === 'initiative' },
    { label: 'Заявка', icon: FileText, action: onTrack, active: view === 'track' || view === 'success' },
    { label: 'Кабинет', icon: UserRound, action: onCabinet, active: view === 'cabinet' },
  ];
  const visible = !editing;
  return <nav className="mobile-bottom-nav" data-visible={visible} data-editing={editing}
    aria-hidden={!visible} inert={!visible} aria-label="Основная навигация">
    {items.map((item, index) => (
      <button style={{ '--nav-index': index } as CSSProperties} key={item.label} type="button"
        onClick={item.action} aria-current={item.active ? 'page' : undefined}
        aria-label={item.label === 'Кабинет' && !signedIn ? 'Войти в кабинет' : item.label}>
        <span><item.icon aria-hidden="true" size={22} strokeWidth={1.85} /></span>
        <span>{item.label}</span>
      </button>
    ))}
  </nav>;
}
