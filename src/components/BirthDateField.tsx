import { CalendarDays, X } from 'lucide-react';
import { cityToday, EARLIEST_BIRTH_DATE, validBirthDate } from '../utils/birthDate.ts';
import '../styles/forms/birth-date.css';

interface BirthDateFieldProps {
  id: string;
  value?: string;
  required?: boolean;
  onChange: (value: string) => void;
}

export function BirthDateField({ id, value = '', required = false, onChange }: BirthDateFieldProps) {
  const invalid = !!value && !validBirthDate(value);
  return <div className="birth-field">
    <div className="birth-heading">
      <label htmlFor={id}><CalendarDays size={17} aria-hidden="true"/>Дата рождения</label>
      <span>{required ? 'Обязательно' : 'По желанию'}</span>
    </div>
    <div className="birth-controls">
      <input id={id} className="pervik-input" type="date" autoComplete="bday"
        required={required} min={EARLIEST_BIRTH_DATE} max={cityToday()} value={value}
        aria-invalid={invalid || undefined} aria-describedby={id + '-hint'}
        onChange={event => onChange(event.target.value)} />
      {!required && value && <button type="button" aria-label="Убрать дату рождения"
        title="Убрать дату рождения" onClick={() => onChange('')}><X size={18}/></button>}
    </div>
    <span id={id + '-hint'} aria-live="polite">
      {invalid ? 'Укажи реальную дату с 1900 года по сегодняшний день.' :
        required ? 'Дату увидит команда, которая рассматривает заявку.' : 'Дата не отображается в рейтинге и общем списке участников.'}
    </span>
  </div>;
}
