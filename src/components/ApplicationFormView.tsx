import { BirthDateField } from './BirthDateField.tsx';
import { ArrowRight, Lightbulb, Users } from 'lucide-react';
import { DirectionInput } from './DirectionInput.tsx';
import { parseTags, tagKey } from '../utils/movementDirections.ts';
import { INITIATIVE_DIRECTIONS } from '../utils/initiativeDirections.ts';
import { DirectionPicker } from './DirectionControls.tsx';
import { ACTIVIST_DIRECTIONS } from '../utils/participantDirections.ts';
import type { InitiativeDirection } from '../utils/initiativeDirections.ts';
import { isInitiativeDirection } from '../utils/initiativeDirections.ts';
import React, { useEffect, useRef, useState } from 'react';
import type { PublicInitiative } from '../utils/publicInitiatives.ts';
import { PARTICIPATION_OPTIONS } from './ParticipationSelect.tsx';
import { createTrackingCode } from '../utils/applicationJourney.ts';
import type { ParticipationRole, PublicImplementation } from '../utils/implementations.ts';
import { PrivacyAcknowledgement } from './PrivacyAcknowledgement.tsx';
import { PRIVACY_VERSION, PRIVACY_ACKNOWLEDGEMENT_ERROR } from '../utils/legal.ts';
import { PhoneInput } from './PhoneInput.tsx';
import { formatRussianPhone, normalizeVkUrl } from '../utils/contactFields.ts';

import type { HelpArea } from '../utils/auth.ts';
export type { HelpArea } from '../utils/auth.ts';

export interface ApplicationFormData {
  direction?: InitiativeDirection;
  directionTags?: string[];
  directionText?: string;
  name: string;
  birthDate?: string;
  category: string;
  customCategoryText?: string;
  helpArea?: HelpArea;
  helpAreas?: HelpArea[];
  description: string;
  phone: string;
  email: string;
  vkUrl?: string;
  isInitiative: boolean;
  supportInitiativeId?: string;
  submissionId?: string;
  trackingCode?: string;
  supportImplementationId?: string;
  participationRole?: ParticipationRole;
  privacyAcknowledged?: boolean;
  privacyVersion?: string;
}

interface ApplicationFormViewProps {
  mode?: 'initiative' | 'activist';
  initialDirection?: InitiativeDirection;
  onSubmitSuccess: (data: ApplicationFormData) => Promise<void>;
  initialHelpArea: HelpArea;
  initialInitiative: PublicInitiative | null;
  initialImplementation?: PublicImplementation | null;
}

const DRAFT_KEY = 'pervik.application-draft.v1';
interface FormDraft { context: string; data: ApplicationFormData; submission: { fingerprint: string; id: string; code: string } }
function readDraft(context: string): FormDraft | null {
  try {
    const draft = JSON.parse(sessionStorage.getItem(`${DRAFT_KEY}:${context}`) || 'null') as FormDraft | null;
    if (draft?.context !== context || !draft.data || !['name', 'phone', 'email', 'description', 'category'].every((key) => typeof draft.data[key as keyof ApplicationFormData] === 'string')) return null;
    if (![...PARTICIPATION_OPTIONS.map((item) => item.value), 'Хочу помочь инициативе', 'Хочу быть активистом'].includes(draft.data.category)) return null;
    if (!ACTIVIST_DIRECTIONS.some((area) => area.id === draft.data.helpArea)) return null;
    return draft;
  } catch { return null; }
}

export const ApplicationFormView: React.FC<ApplicationFormViewProps> = ({
  mode = 'initiative',
  initialDirection,
  onSubmitSuccess,
  initialHelpArea,
  initialInitiative,
  initialImplementation = null,
}) => {
  const context = `${mode}:${initialInitiative?.id || 'general'}:${initialImplementation?.id || 'general'}`;
  const [savedDraft] = useState(() => readDraft(context));
  const defaultData: ApplicationFormData = {
    name: '',
    direction: initialDirection,
    directionText: INITIATIVE_DIRECTIONS.find(item => item.id === initialDirection)?.label || '',
    directionTags: [],
    category: initialInitiative ? 'Хочу помочь инициативе' : mode === 'initiative' ? 'Есть своя инициатива' : 'Хочу быть активистом',
    customCategoryText: '',
    helpArea: initialHelpArea,
    helpAreas: !initialInitiative && mode === 'initiative' ? [initialHelpArea] : [],
    description: '',
    phone: '',
    email: '',
    vkUrl: '',
    isInitiative: !initialInitiative && mode === 'initiative',
    participationRole: initialImplementation && initialImplementation.volunteerSlots > initialImplementation.volunteersAccepted ? 'volunteer' : 'activist',
  };
  const [formData, setFormData] = useState<ApplicationFormData>(() => {
    if (!savedDraft) return defaultData;
    const data = savedDraft.data;
    const direction = initialDirection ?? (isInitiativeDirection(data.direction) ? data.direction : undefined);
    const previousLabel = INITIATIVE_DIRECTIONS.find(item => item.id === direction)?.label || '';
    const previousTags = ACTIVIST_DIRECTIONS.filter(item => data.helpAreas?.includes(item.id)).map(item => item.label);
    return { ...data, direction, phone: data.phone ? formatRussianPhone(data.phone) : '',
      directionText: initialDirection && initialDirection !== data.direction ? previousLabel : data.directionText ?? previousLabel,
      directionTags: data.directionTags ?? (mode === 'activist' && !initialInitiative ? previousTags : []) };
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [directionError, setDirectionError] = useState(false);
  const [privacyAcknowledged, setPrivacyAcknowledged] = useState(false);
  useEffect(() => { setPrivacyAcknowledged(false); }, [context]);
  const submission = useRef(savedDraft?.submission || { fingerprint: '', id: '', code: '' });
  const submitted = useRef(false);
  const hasDraft = Boolean(formData.directionTags?.length) || formData.directionText !== defaultData.directionText || [formData.name, formData.birthDate, formData.description, formData.phone, formData.email, formData.vkUrl, formData.customCategoryText].some(value => value?.trim())
    || (formData.isInitiative ? formData.direction !== initialDirection : Boolean(formData.helpAreas?.length));
  useEffect(() => {
    if (submitted.current) return;
    if (!hasDraft) {
      try { sessionStorage.removeItem(`${DRAFT_KEY}:${context}`); } catch { /* Storage may be unavailable. */ }
      return;
    }
    try { sessionStorage.setItem(`${DRAFT_KEY}:${context}`, JSON.stringify({ context, data: formData, submission: submission.current })); } catch { /* Form remains usable with storage disabled. */ }
  }, [formData, context, hasDraft]);
  const isSupport = Boolean(initialInitiative && formData.category === 'Хочу помочь инициативе');

  const isCustomOption = formData.category === 'Свой вариант (указать область)';
  const isInitiativeOption = formData.category === 'Есть своя инициатива';
  const scene = isInitiativeOption ? 'login-pond' : 'city-centre';
  const extension = isInitiativeOption ? 'jpg' : 'webp';
  const isActivist = !isInitiativeOption && !isSupport;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    const { directionText = '', directionTags = [], ...fields } = formData;
    const words = isInitiativeOption ? [] : [...directionTags];
    if (directionText.trim() && !words.some(word => tagKey(word).replaceAll(' ', '') === tagKey(directionText).replaceAll(' ', ''))) words.push(directionText);
    const tags = isSupport ? undefined : parseTags(words, isInitiativeOption);
    if (tags === null) {
      const field = document.getElementById('topic-name') as HTMLInputElement | null;
      field?.setCustomValidity('Напиши направление словами.'); field?.reportValidity(); return;
    }
    if (isSupport && !formData.helpAreas?.length) { setDirectionError(true); setSubmitError(''); document.querySelector<HTMLInputElement>('[data-direction-picker=activist] input')?.focus(); return; }
    const invalidText = !formData.name.trim() ? 'form-name' : !formData.description.trim() ? 'form-description' : '';
    if (invalidText) {
      const field = document.getElementById(invalidText) as HTMLInputElement | HTMLTextAreaElement | null;
      field?.setCustomValidity('Заполни это поле.'); field?.reportValidity(); return;
    }
    if (normalizeVkUrl(formData.vkUrl || '') === null) {
      const field = document.getElementById('form-vk') as HTMLInputElement | null;
      field?.setCustomValidity('Добавь ссылку на ВКонтакте: https://vk.com/твой_профиль.'); field?.reportValidity(); return;
    }
    if (!privacyAcknowledged) { setSubmitError(PRIVACY_ACKNOWLEDGEMENT_ERROR); return; }
    if (
      !formData.name.trim() ||
      !formData.phone.trim() ||
      !formData.email.trim() ||
      !formData.description.trim()
    ) {
      return;
    }
    if (isCustomOption && !formData.customCategoryText?.trim()) {
      return;
    }

    setSubmitError('');
    setIsSubmitting(true);
    try {
      const payload = { ...fields, birthDate: fields.category === 'Хочу быть активистом' ? fields.birthDate : undefined, directionTags: tags, direction: undefined, helpAreas: !isInitiativeOption ? (formData.helpAreas?.length ? formData.helpAreas : [formData.helpArea!]) : [formData.helpArea!], customCategoryText: isCustomOption ? formData.customCategoryText : undefined, participationRole: isSupport && initialImplementation ? formData.participationRole : undefined, ...(isSupport ? { supportInitiativeId: initialInitiative!.id, ...(initialImplementation ? { supportImplementationId: initialImplementation.id } : {}) } : {}) };
      const fingerprint = JSON.stringify(payload);
      if (submission.current.fingerprint !== fingerprint) submission.current = { fingerprint, id: crypto.randomUUID(), code: createTrackingCode() };
      try { sessionStorage.setItem(`${DRAFT_KEY}:${context}`, JSON.stringify({ context, data: formData, submission: submission.current })); } catch { /* In-memory retry remains available. */ }
      await onSubmitSuccess({ ...payload, vkUrl: normalizeVkUrl(formData.vkUrl || '') || '', submissionId: submission.current.id, trackingCode: submission.current.code, privacyAcknowledged, privacyVersion: PRIVACY_VERSION });
      submitted.current = true;
      try { sessionStorage.removeItem(`${DRAFT_KEY}:${context}`); } catch { /* Storage may be unavailable. */ }
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Не удалось отправить заявку. Попробуйте ещё раз.');
    } finally { setIsSubmitting(false); }
  };

  return (
    <div className="platform-form-wrap city-application">
      <main data-validation-scope className="platform-form-card">
        <header className="application-form-heading">
          <h1>{isInitiativeOption ? <>Твоя <span>идея</span></> : isSupport ? <>Помочь <span>проекту</span></> : <>Стать <span>активистом</span></>}</h1>
          <p>{isInitiativeOption ? 'Расскажи, что хочешь изменить в Екатеринбурге и кому это поможет.' : isSupport ? 'Расскажи команде, чем ты можешь помочь.' : 'Расскажи о своих интересах, чтобы команда могла пригласить тебя в проект.'}</p>
          <img alt="" width="768" height="256" src={`/brand/${scene}-768.${extension}`}
            srcSet={`/brand/${scene}-768.${extension} 768w, /brand/${scene}-1536.${extension} 1536w`}
            sizes="(max-width: 900px) min(100vw, 560px), min(44vw, 560px)" />
        </header>
        <div className="application-sheet">
        {!isSupport && <nav className="submission-switch" aria-label="Выбор формы">
          <a href="/?view=form&kind=initiative" aria-current={isInitiativeOption ? 'page' : undefined}><Lightbulb size={18} aria-hidden="true" />Инициатива</a>
          <a href="/?view=form&kind=activist" aria-current={isActivist ? 'page' : undefined}><Users size={18} aria-hidden="true" />Активист</a>
        </nav>}
        <form onSubmit={handleSubmit} className="application-form">
          {isSupport && <div className="application-support-context"><strong>{initialInitiative!.title}</strong><p>{initialImplementation ? `${initialImplementation.organization} · ответственный ${initialImplementation.ownerName}` : 'Отклик получит команда проекта.'}</p></div>}
          <fieldset disabled={isSubmitting} className="application-form-fields">
          <legend className="sr-only">Данные заявки</legend>
          {isSupport && initialImplementation && <div><label htmlFor="event-participation-role" className="block text-[13px] font-medium mb-1.5">Твоя роль</label><select id="event-participation-role" className="pervik-input" required value={formData.participationRole} onChange={(event) => setFormData({ ...formData, participationRole: event.target.value as ParticipationRole })}><option value="activist" disabled={initialImplementation.activistSlots <= initialImplementation.activistsAccepted}>Активист · свободно {Math.max(0, initialImplementation.activistSlots - initialImplementation.activistsAccepted)}</option><option value="volunteer" disabled={initialImplementation.volunteerSlots <= initialImplementation.volunteersAccepted}>Волонтёр · свободно {Math.max(0, initialImplementation.volunteerSlots - initialImplementation.volunteersAccepted)}</option></select></div>}

          {/* Свой текст, если выбран «Свой вариант» */}
          {isCustomOption && (
            <div className="p-3.5 bg-[#F7F8FA] rounded-[12px] border border-[#E8EAEE] space-y-2">
              <label htmlFor="custom-category-text" className="block text-[12px] font-semibold text-[#0F1115]">
                Опиши свой формат помощи
              </label>
              <input
                id="custom-category-text"
                type="text"
                required
                maxLength={120}
                placeholder="Например, настроить звук или провести квиз"
                value={formData.customCategoryText || ''}
                onChange={(e) => setFormData({ ...formData, customCategoryText: e.target.value })}
                className="pervik-input bg-white"
              />
            </div>
          )}

          {!isSupport && <DirectionInput single={isInitiativeOption} tags={formData.directionTags || []} text={formData.directionText || ''}
            onChange={(directionTags, directionText) => setFormData(data => ({ ...data, directionTags, directionText }))} />}
          {isSupport && <DirectionPicker kind="activist" selected={formData.helpAreas || []} error={directionError && !formData.helpAreas?.length} onChange={values => { setDirectionError(false); setFormData(data => ({ ...data, helpAreas: values as HelpArea[], helpArea: (values[0] || data.helpArea) as HelpArea })); }} />}

          {/* Описание */}
          <div>
            <label htmlFor="form-description" className="block text-[13px] font-medium text-[#0F1115] mb-1.5">
              {isInitiativeOption ? 'Что хочешь сделать?' : isSupport ? 'Чем ты готов помочь проекту?' : 'Что тебе интересно делать?'}
            </label>
            <textarea
              id="form-description"
              aria-describedby="description-count"
              required
              maxLength={5000}
              rows={3}
              placeholder={
                isInitiativeOption
                  ? 'Для кого эта идея? Что нужно, чтобы её воплотить?'
                  : 'Расскажи о своих навыках и когда можешь помочь'
              }
              value={formData.description}
              onChange={(e) => { e.target.setCustomValidity(''); setFormData({ ...formData, description: e.target.value }); }}
              className="pervik-input resize-y min-h-[90px]"
            />
            <span id="description-count">{formData.description.length} / 5000</span>
          </div>

          {/* Телефон и Email */}
          <h2 className="contact-heading">Контакты</h2>
          {/* Имя */}
          <div>
            <label htmlFor="form-name" className="block text-[13px] font-medium text-[#0F1115] mb-1.5">
              ФИО
            </label>
            <input
              id="form-name"
              type="text"
              required
              maxLength={120}
              autoComplete="name"
              placeholder="Фамилия Имя Отчество"
              value={formData.name}
              onChange={(e) => { e.target.setCustomValidity(''); setFormData({ ...formData, name: e.target.value }); }}
              className="pervik-input"
            />
          </div>


          {formData.category === 'Хочу быть активистом' && (
            <BirthDateField id="form-birth-date" required value={formData.birthDate}
              onChange={birthDate => setFormData(previous => ({ ...previous, birthDate }))} />
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="form-phone" className="block text-[13px] font-medium text-[#0F1115] mb-1.5">
                Телефон
              </label>
              <PhoneInput
                id="form-phone"
                required
                value={formData.phone}
                onChange={(phone) => setFormData({ ...formData, phone })}
                className="pervik-input"
              />
            </div>

            <div>
              <label htmlFor="form-email" className="block text-[13px] font-medium text-[#0F1115] mb-1.5">
                Почта
              </label>
              <input
                id="form-email"
                type="email"
                pattern={'[^\\s@]+@[^\\s@]+\\.[^\\s@]+'}
                data-validation-pattern="Проверь почту: например, name@example.com."
                required
                autoComplete="email"
                maxLength={160}
                placeholder="name@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="pervik-input"
              />
            </div>
          </div>

          {/* Кнопка отправки */}
          <div className="optional-contact-field">
            <label htmlFor="form-vk">ВКонтакте <span>Необязательно</span></label>
            <input id="form-vk" type="url" maxLength={500} autoComplete="url" className="pervik-input" placeholder="https://vk.com/твой_профиль" value={formData.vkUrl || ''}
              onChange={event => { event.target.setCustomValidity(''); setFormData({ ...formData, vkUrl: event.target.value }); }}
              onBlur={event => { const normalized = normalizeVkUrl(event.target.value); if (normalized !== null) setFormData(previous => ({ ...previous, vkUrl: normalized })); }}
              aria-describedby="form-vk-hint" />
            <p id="form-vk-hint">Контакты видит только команда.{isInitiativeOption && ' После одобрения имя и описание появятся в каталоге.'}</p>
          </div>
          <PrivacyAcknowledgement checked={privacyAcknowledged} onChange={setPrivacyAcknowledged} />
          <button
            type="submit"
            disabled={isSubmitting}
            className="city-submit"
          >
            {isSubmitting ? 'Отправляем…' : isInitiativeOption ? 'Отправить идею' : isSupport ? 'Отправить отклик' : 'Отправить анкету'}
            <ArrowRight size={22} aria-hidden="true" />
          </button>
          </fieldset>
          {submitError && <p className="inline-error" role="alert">{submitError}</p>}

        </form>
        {hasDraft && <div className="application-draft-note">
          <p>Черновик в этой вкладке</p>
          <button type="button" disabled={isSubmitting} data-clear-validation onClick={() => {
            setFormData(defaultData);
            setPrivacyAcknowledged(false);
            setDirectionError(false);
            submission.current = { fingerprint: '', id: '', code: '' };
            setSubmitError('');
          }}>Очистить</button>
        </div>}

        </div>
      </main>
    </div>
  );
};
