import { Plus, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { recognizeTopic, tagKey, TAG_LENGTH, TAG_LIMIT } from '../utils/movementDirections.ts';

interface Props {
  single: boolean;
  tags: string[];
  text: string;
  onChange: (tags: string[], text: string) => void;
}

export function DirectionInput({ single, tags, text, onChange }: Props) {
  const field = useRef<HTMLInputElement>(null);
  const [notice, setNotice] = useState('');
  const full = !single && tags.length >= TAG_LIMIT;
  const topic = recognizeTopic(text);
  function update(next: string[], value: string) {
    setNotice('');
    field.current?.setCustomValidity('');
    onChange(next, value);
  }
  function add() {
    const key = tagKey(text).replaceAll(' ', '');
    if (!key || full) return;
    if (tags.some(tag => tagKey(tag).replaceAll(' ', '') === key)) {
      update(tags, '');
      setNotice('Такое направление уже есть.');
    } else update([...tags, text.trim().replace(/\s+/g, ' ')], '');
    field.current?.focus();
  }
  return <div className="topic-input">
    <label htmlFor="topic-name">{single ? 'Направление инициативы' : 'Твои направления'}
      {!single && <span>{tags.length} из {TAG_LIMIT}</span>}
    </label>
    <p id="topic-hint">{single ? 'Напиши, к какому направлению Движения Первых относится идея. Можно своими словами.' : 'Укажи до пяти направлений Движения Первых своими словами. Добавляй их по одному кнопкой «+» или клавишей Enter.'}</p>
    {!single && tags.length > 0 && <ul aria-label="Добавленные направления">{tags.map((tag, i) =>
      <li key={tag}><span>{tag}<small>{recognizeTopic(tag)?.label || 'Своё направление'}</small></span>
        <button type="button" aria-label={`Убрать «${tag}»`} onClick={() => {
          update(tags.filter((_, n) => n !== i), text);
          requestAnimationFrame(() => field.current?.focus());
        }}><X size={17} /></button>
      </li>)}</ul>}
    <div className="topic-line">
      <input id="topic-name" className="pervik-input" ref={field} value={text}
        required={single || tags.length === 0} disabled={full} maxLength={TAG_LENGTH}
        autoComplete="off" enterKeyHint={single ? 'next' : 'done'}
        aria-describedby="topic-hint topic-match"
        placeholder={full ? 'Добавлено пять направлений' : single ? 'Например, робототехника' : 'Например, видеомонтаж'}
        onChange={event => update(tags, event.target.value)}
        onKeyDown={event => {
          if (event.nativeEvent.isComposing || event.key !== 'Enter') return;
          event.preventDefault();
          if (!single && text.trim()) add();
          else document.getElementById('form-description')?.focus();
        }} />
      {!single && !full && <button type="button" aria-label="Добавить направление" disabled={!tagKey(text)} onClick={add}><Plus size={21} /></button>}
    </div>
    <p id="topic-match" role="status">{notice || (full ? 'Чтобы добавить другое направление, убери один тег.' :
      text.trim() ? topic?.label || 'Сохраним как своё направление' : '')}</p>
  </div>;
}
