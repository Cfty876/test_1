import { FitText } from './FitText.tsx';
import {useCallback,useEffect,useRef,useState} from 'react';
import '../styles/workspace/calendar.css';
import {CalendarDays,ChevronLeft,ChevronRight,MapPin,Plus,Trophy,X} from 'lucide-react';
import type {UserSession} from '../utils/auth.ts';
import {CALENDAR_PRIORITIES, PRIORITY_LABELS, type CalendarPriority, MERIT_LABELS,type MeritKind,type MemberHubSnapshot,type CalendarItem,type MeritEntry,type MeritClaimView} from '../utils/memberHub.ts';
import {platformRequest} from '../utils/platformApi.ts';
import {useLiveRefresh} from '../utils/useLiveRefresh.ts';
import {CabinetPagination} from './CabinetUI.tsx';
import {ModalDialog} from './ModalDialog.tsx';
const dateKey=(d:Date)=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
export function useMemberHub(){
 const sequence=useRef(0);const [hub,setHub]=useState<MemberHubSnapshot|null>(null);const [error,setError]=useState('');
 const refresh=useCallback(async(signal?:AbortSignal)=>{const request=++sequence.current;try{const value=await platformRequest<MemberHubSnapshot>('/member-hub',undefined,signal);if(!signal?.aborted&&request===sequence.current){setHub(value);setError('');}}catch(e){if(!signal?.aborted&&request===sequence.current)setError(e instanceof Error?e.message:'Не удалось обновить данные.');throw e;}},[]);
 useEffect(()=>{const c=new AbortController();void refresh(c.signal).catch(()=>{});return()=>{c.abort();sequence.current++;};},[refresh]);
 const issue=useLiveRefresh(refresh,true);return {hub,refresh,error:error||issue};
}
export function CommunityPanel({section,user}:{section:'ranking'|'calendar';user:UserSession;}){
 const data=useMemberHub();return <>{data.error&&<p className="inline-error" role="alert">{data.error}</p>}{!data.hub?<p role="status">Загружаем данные…</p>:section==='ranking'?<MeritPanel hub={data.hub} refresh={data.refresh} user={user}/>:<CouncilCalendar hub={data.hub} refresh={data.refresh}/>}</>;
}
export function CouncilCalendar({hub,refresh}:{hub:MemberHubSnapshot;refresh:()=>Promise<void>}){
 const today = dateKey(new Date());
 const [day,setDay] = useState(today);
 const [priority,setPriority] = useState<CalendarPriority>('normal');
 const current = new Date(day+'T12:00:00');
 const year = current.getFullYear(), month = current.getMonth();
 function shiftMonth(delta:number) {
   const last = new Date(year,month+delta+1,0,12).getDate();
   setDay(dateKey(new Date(year,month+delta,Math.min(current.getDate(),last),12)));
 }
 const [requestId,setRequestId]=useState('');const [notice,setNotice]=useState('');const [editing,setEditing]=useState<CalendarItem|null>(null);const [creating,setCreating]=useState(false);const [title,setTitle]=useState('');const [start,setStart]=useState('');const [end,setEnd]=useState('');const [location,setLocation]=useState('');const [description,setDescription]=useState('');const [cancel,setCancel]=useState(false);const [busy,setBusy]=useState(false);const [error,setError]=useState('');
 function open(event?:CalendarItem){setPriority(event?.priority ?? "normal");setRequestId(crypto.randomUUID());setNotice('');setEditing(event||null);setCreating(!event);setTitle(event?.title||'');setStart(event?.startDate||day);setEnd(event?.endDate||day);setLocation(event?.location||'');setDescription(event?.description||'');setError('');setCancel(false);}
 async function save(){if(busy)return;setBusy(true);setError('');try{await platformRequest('/calendar-event',{requestId,id:editing?.id,version:editing?.version,title,startDate:start,endDate:end||start,location,description,priority,cancel});if(!cancel)setDay(start);setEditing(null);setCreating(false);setNotice('Событие сохранено. Календарь обновляется автоматически.');await refresh().catch(()=>{});}catch(e){setError(e instanceof Error?e.message:'Не удалось сохранить событие.');}finally{setBusy(false);}}
 const offset = (new Date(year,month,1,12).getDay()+6)%7;
 const total = new Date(year,month+1,0,12).getDate();
 const days = Array.from({length:Math.ceil((offset+total)/7)*7},(_,i)=>new Date(year,month,1-offset+i,12));
 const eventsOn = (key:string)=>hub.calendar.filter(e=>e.startDate<=key && e.endDate>=key);
 const level = (e:CalendarItem)=>e.priority ?? 'normal';
 const selected = eventsOn(day).sort((a,b)=>CALENDAR_PRIORITIES.indexOf(level(a))-CALENDAR_PRIORITIES.indexOf(level(b)));
 const upcoming = hub.calendar.filter(e=>e.endDate>=today).slice(0,5);
 const format = (key:string)=>new Date(key+'T12:00:00').toLocaleDateString('ru-RU',{day:'numeric',month:'short',year:key.slice(0,4)!==day.slice(0,4)?'numeric':undefined});
 return <section className="community-calendar">
   <div className="member-section-heading">
     <div><h2>Календарь движения</h2><p>Выбери дату, чтобы увидеть события Совета и инициативы.</p></div>
     {hub.canEditCalendar&&<button type="button" className="home-primary" onClick={()=>open()}><Plus size={17}/>Добавить событие</button>}
   </div>
   {notice&&<p className="journey-notice" role="status">{notice}</p>}
   <div className="council-dates">
     <div className="dates-sheet">
       <div className="dates-bar">
         <h3 aria-live="polite">{current.toLocaleDateString('ru-RU',{month:'long'})} <span>{year}</span></h3>
         <button type="button" onClick={()=>setDay(today)}>Сегодня</button>
         <button type="button" aria-label="Предыдущий месяц" onClick={()=>shiftMonth(-1)}><ChevronLeft size={19}/></button>
         <button type="button" aria-label="Следующий месяц" onClick={()=>shiftMonth(1)}><ChevronRight size={19}/></button>
       </div>
       <div className="dates-grid">
         {['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(d=><span key={d}>{d}</span>)}
         {days.map(d=>{
           const key=dateKey(d), events=eventsOn(key);
           const levels=CALENDAR_PRIORITIES.filter(p=>events.some(e=>level(e)===p));
           const labels=levels.map(p=>PRIORITY_LABELS[p]).join(', ');
           return <button type="button" key={key} aria-pressed={key===day} aria-current={key===today?'date':undefined}
             aria-label={d.toLocaleDateString('ru-RU')+', событий: '+events.length+(labels?', важность: '+labels:'')}
             data-priority={levels[0]} data-outside={d.getMonth()!==month} onClick={()=>setDay(key)}>
             <span>{d.getDate()}</span>
             <span className="date-marks" aria-hidden="true">{levels.map(p=><i key={p} data-priority={p}/>)}{events.length>1&&<small>{events.length}</small>}</span>
           </button>;
         })}
       </div>
       <div className="dates-key"><span>Важность</span>{CALENDAR_PRIORITIES.map(p=><span key={p} data-priority={p}><i/>{PRIORITY_LABELS[p]}</span>)}</div>
     </div>
     <div className="dates-agenda">
       <h3 aria-live="polite">{current.toLocaleDateString('ru-RU',{day:'numeric',month:'long'})}<span>{current.toLocaleDateString('ru-RU',{weekday:'long'})}</span></h3>
       {selected.length?selected.map(event=><article key={event.source+event.id} data-priority={level(event)}>
         <div className="date-meta"><span><i/>{PRIORITY_LABELS[level(event)]} важность</span>{event.source==='event'?'Событие Совета':event.status==='proposed'?'Инициатива · ждёт согласования':'Инициатива'}</div>
         <h4>{event.title}</h4>
         <p><CalendarDays size={16}/>{format(event.startDate)}{event.endDate!==event.startDate&&' — '+format(event.endDate)}</p>
         {event.location&&<p><MapPin size={16}/>{event.location}</p>}
         {event.description&&<p className="date-description">{event.description}</p>}
         {event.source==='event'&&hub.canEditCalendar&&<button type="button" className="cabinet-text-link" onClick={()=>open(event)}>Изменить событие</button>}
       </article>):<div className="dates-empty"><CalendarDays size={26}/>На этот день событий нет</div>}
       {upcoming.length>0&&<div className="dates-next"><h4>Ближайшие события</h4>
         {upcoming.map(event=><button type="button" key={event.source+event.id} data-priority={level(event)}
           onClick={()=>setDay(event.startDate<today?today:event.startDate)}>
           <i/><span>{event.title}</span><time dateTime={event.startDate}>{event.startDate<=today?'Сегодня':format(event.startDate)}</time>
         </button>)}
       </div>}
     </div>
   </div>
 {(creating||editing)&&hub.canEditCalendar&&<ModalDialog className="cabinet-dialog" labelledBy="event-edit-title" busy={busy} onClose={()=>{setCreating(false);setEditing(null);}}><form className="workflow-dialog" onSubmit={e=>{e.preventDefault();void save();}}><div className="workflow-dialog-heading"><h2 id="event-edit-title">{editing?'Изменить событие':'Новое событие'}</h2><button type="button" disabled={busy} aria-label="Закрыть" onClick={()=>{setCreating(false);setEditing(null);}}><X/></button></div><fieldset disabled={busy}><label>Название<input className="pervik-input" required minLength={3} maxLength={160} value={title} onChange={e=>setTitle(e.target.value)}/></label><div className="project-dates"><label>Начало<input className="pervik-input" required type="date" value={start} onChange={e=>{setStart(e.target.value);if(!end||end<e.target.value)setEnd(e.target.value);}}/></label><label>Окончание<input className="pervik-input" required type="date" min={start} value={end} onChange={e=>setEnd(e.target.value)}/></label></div><div className="priority-picker" role="radiogroup" aria-label="Важность события">
   <span>Важность события</span>
   <div>{CALENDAR_PRIORITIES.map(p=><label key={p} data-priority={p}>
     <input type="radio" name="priority" checked={priority===p} value={p} onChange={()=>setPriority(p)}/>
     <span><i/>{PRIORITY_LABELS[p]}</span>
   </label>)}</div>
 </div><label>Где проводится<input className="pervik-input" required maxLength={200} value={location} onChange={e=>setLocation(e.target.value)}/></label><label>Что важно знать<textarea className="pervik-input" rows={4} maxLength={3000} value={description} onChange={e=>setDescription(e.target.value)}/></label>{editing&&<label className="member-check"><input type="checkbox" checked={cancel} onChange={e=>setCancel(e.target.checked)}/>Отменить это событие и убрать его из календаря</label>}{error&&<p className="inline-error" role="alert">{error}</p>}<button className="home-primary" type="submit">{busy?'Сохраняем…':cancel?'Подтвердить отмену':'Сохранить событие'}</button></fieldset></form></ModalDialog>}
 </section>;
}
// The account form uses surname, given name, patronymic in that order.
function rankingName(fullName: string) {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 1) return parts[0] || 'Участник';
  const initial = (word: string) => Array.from(word)[0].toLocaleUpperCase('ru') + '.';
  // Some older accounts were entered as Имя Отчество Фамилия.
  const patronymic = /(?:ович|евич|овна|евна|ична|инична|ьевич|ьевна)$/iu;
  if (parts.length === 3 && patronymic.test(parts[1]) && !patronymic.test(parts[2])) {
    return [parts[0], initial(parts[2]), initial(parts[1])].join(' ');
  }
  const [surname, given, ...rest] = parts;
  return [given, initial(surname), ...rest.map(initial)].join(' ');
}

function rankingSearchKey(value: string) {
  return value.toLocaleLowerCase('ru').replace(/ё/g, 'е').replace(/\./g, '').trim().replace(/\s+/g, ' ');
}

export function MeritPanel({hub,refresh,user,schoolMode=false}:{schoolMode?:boolean;hub:MemberHubSnapshot;refresh:()=>Promise<void>;user:UserSession;}){
 const [query,setQuery]=useState('');const [rankingPage,setRankingPage]=useState(1);const [claimPage,setClaimPage]=useState(1);const [historyPage,setHistoryPage]=useState(1);const [claimFilter,setClaimFilter]=useState('pending');const [claiming,setClaiming]=useState(false);const [review,setReview]=useState<MeritClaimView|null>(null);const [reverse,setReverse]=useState<MeritEntry|null>(null);const [recipient,setRecipient]=useState(hub.myAccountId||hub.ranking[0]?.id||'');const [kind,setKind]=useState<MeritKind>('vk');const [project,setProject]=useState('');const [evidence,setEvidence]=useState('');const [description,setDescription]=useState('');const [decision,setDecision]=useState<'approved'|'rejected'>('approved');const [points,setPoints]=useState('');const [reason,setReason]=useState('');const [busy,setBusy]=useState(false);const [error,setError]=useState('');const [notice,setNotice]=useState('');
 const mine=hub.ranking.find(r=>r.mine);
 const search = rankingSearchKey(query);
 const rows = hub.ranking.filter(row => !search ||
   [row.name, rankingName(row.name), row.school].some(value => rankingSearchKey(value).includes(search)));
 const completed=hub.projects.filter(i=>i.scope===kind&&i.accountId===(hub.canScore?recipient:hub.myAccountId));
 async function act(route:string,body:unknown){if(busy)return;setBusy(true);setError('');try{await platformRequest(route,body);setClaiming(false);setReview(null);setReverse(null);setNotice('Изменения сохранены. Рейтинг обновится автоматически.');await refresh().catch(()=>{});}catch(e){setError(e instanceof Error?e.message:'Не удалось сохранить решение.');}finally{setBusy(false);}}
 const rankedPage=Math.min(rankingPage,Math.max(1,Math.ceil(rows.length/15)));const claims=hub.claims.filter(c=>!hub.canScore||claimFilter==='all'||c.status===claimFilter);const claimsPage=Math.min(claimPage,Math.max(1,Math.ceil(claims.length/10)));const ledgerPage=Math.min(historyPage,Math.max(1,Math.ceil(hub.ledger.length/10)));
 const pending=hub.claims.filter(c=>c.status==='pending');const openReview=(claim:typeof review)=>{setReview(claim);setPoints('');setReason('');setDecision('approved');setError('');};
 const rules=<p className="member-hint">Фиксированные нормативы пока разрабатываются. Председатель Екатеринбурга, его заместитель, кураторы или администратор назначают баллы вручную и указывают основание. Собственную заявку проверяет другой сотрудник.</p>;
 return <section className="merit-panel"><div className="member-section-heading"><div><h2>Рейтинг председателей</h2><p>За всё время · баллы появляются только после проверки результата.</p></div><button type="button" className="home-primary" disabled={!hub.ranking.length} onClick={()=>{setClaiming(true);setError('');setEvidence('');setDescription('');setProject('');}}>Подать заявку на баллы</button></div>{mine&&<div className="my-merit"><Trophy size={23}/><strong>{mine.points}</strong><span>ваших баллов{mine.points>0?` · место ${mine.rank}`:' · пока без начислений'}</span></div>}{schoolMode?<details className="school-points-help"><summary>Как получить баллы и кто их проверяет?</summary>{rules}</details>:rules}<label className="member-search">Найти председателя или школу<input className="pervik-input" type="search" placeholder="Имя, фамилия или школа" value={query} onChange={e=>{setQuery(e.target.value);setRankingPage(1);}}/></label><div className="rating-list">{rows.slice((rankedPage-1)*15,rankedPage*15).map(row=><article key={row.id} className={row.mine?'rating-row is-mine':'rating-row'}><span className="rating-place" data-rank={row.points>0?row.rank:undefined}>{row.points>0?row.rank:'—'}</span><div><strong><FitText text={rankingName(row.name)} />{row.mine&&<small>Это вы</small>}</strong><span><FitText text={row.school} /></span></div><b>{row.points}<small>баллов</small></b></article>)}{!rows.length&&<p>Председатели не найдены.</p>}</div><CabinetPagination total={rows.length} page={rankedPage} size={15} onChange={setRankingPage}/>
 {notice&&<p className="journey-notice" role="status">{notice}</p>}{error&&!claiming&&!review&&!reverse&&<p className="inline-error" role="alert">{error}</p>}
 <details className="merit-requests" open={hub.canScore}><summary>{hub.canScore?'Заявки на проверку':'Мои заявки'} · {pending.length} новых</summary>{hub.canScore&&<label className="member-search">Какие заявки показать<select className="pervik-input" value={claimFilter} onChange={e=>{setClaimFilter(e.target.value);setClaimPage(1);}}><option value="pending">Ждут проверки</option><option value="approved">Баллы начислены</option><option value="rejected">Отклонены</option><option value="revoked">Начисления отменены</option><option value="all">Все заявки</option></select></label>}{claims.slice((claimsPage-1)*10,claimsPage*10).map(claim=><article className="merit-request" key={claim.id}><div><strong>{hub.canScore?claim.name:MERIT_LABELS[claim.kind]}</strong><p>{MERIT_LABELS[claim.kind]} · {claim.status==='pending'?'Ожидает решения':claim.status==='approved'?`Начислено: ${claim.points}`:claim.status==='revoked'?'Начисление отменено':'Отклонена'}</p><p>{claim.description}</p>{claim.evidence&&<a href={claim.evidence} target="_blank" rel="noreferrer">Открыть пост ВКонтакте</a>}{claim.reason&&<p>{claim.reviewerName}: {claim.reason}</p>}</div>{hub.canScore&&claim.status==='pending'&&<button type="button" className="cabinet-button" disabled={claim.accountId===hub.myAccountId&&user.role!=='admin'} title={claim.accountId===hub.myAccountId&&user.role!=='admin'?'Вашу заявку должен проверить другой сотрудник':undefined} onClick={()=>openReview(claim)}>Рассмотреть</button>}</article>)}{!claims.length&&<p>В этом списке пока нет заявок.</p>}<CabinetPagination total={claims.length} page={claimsPage} size={10} onChange={setClaimPage}/></details>
 <details className="merit-history"><summary>История начислений и исправлений</summary>{hub.ledger.slice((ledgerPage-1)*10,ledgerPage*10).map(entry=><article className="merit-request" key={entry.id}><div><strong>{entry.points>0?'+':''}{entry.points} баллов {hub.canScore&&`· ${rankingName(hub.ranking.find(r=>r.id===entry.accountId)?.name||'Участник')}`}</strong><p>{entry.reason}</p><small>{entry.reviewerName} · {new Date(entry.createdAt).toLocaleString('ru-RU')}</small></div>{user.role==='admin'&&entry.points>0&&!hub.ledger.some(e=>e.reversalOf===entry.id)&&<button type="button" className="cabinet-button" onClick={()=>{setReverse(entry);setReason('');setError('');}}>Исправить начисление</button>}</article>)}{!hub.ledger.length&&<p>Здесь появятся подтверждённые баллы и причины их начисления.</p>}<CabinetPagination total={hub.ledger.length} page={ledgerPage} size={10} onChange={setHistoryPage}/></details>
 {claiming&&<ModalDialog className="cabinet-dialog" labelledBy="merit-claim-title" busy={busy} onClose={()=>setClaiming(false)}><form className="workflow-dialog" onSubmit={e=>{e.preventDefault();void act('/merit-claim',{accountId:hub.canScore?recipient:hub.myAccountId,kind,implementationId:project,evidence,description});}}><div className="workflow-dialog-heading"><h2 id="merit-claim-title">Заявка на баллы</h2><button type="button" disabled={busy} aria-label="Закрыть" onClick={()=>setClaiming(false)}><X/></button></div><fieldset disabled={busy}>{hub.canScore&&<label>За кого подаёте<select className="pervik-input" value={recipient} onChange={e=>{setRecipient(e.target.value);setProject('');}}>{hub.ranking.map(r=><option key={r.id} value={r.id}>{r.name} · {r.school}</option>)}</select></label>}<label>За что начислить баллы<select className="pervik-input" value={kind} onChange={e=>{setKind(e.target.value as MeritKind);setProject('');}}>{Object.entries(MERIT_LABELS).map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>{kind==='vk'?<label>Прямая ссылка на пост ВКонтакте<input className="pervik-input" type="url" required maxLength={1500} placeholder="https://vk.com/wall…" value={evidence} onChange={e=>setEvidence(e.target.value)}/></label>:<label>Подтверждённый проект<select className="pervik-input" required value={project} onChange={e=>setProject(e.target.value)}><option value="">Выберите завершённый проект</option>{completed.map(i=><option key={i.id} value={i.id}>{i.title} · {i.location}</option>)}</select><small>Если проекта нет, дождитесь подтверждения отчёта. Баллы начисляются ответственному за проект.</small></label>}<label>Что сделано и какой результат<textarea className="pervik-input" minLength={10} maxLength={3000} required rows={4} value={description} onChange={e=>setDescription(e.target.value)}/></label>{error&&<p className="inline-error" role="alert">{error}</p>}<button type="submit" className="home-primary">{busy?'Отправляем…':'Отправить на проверку'}</button></fieldset></form></ModalDialog>}
 {review&&hub.canScore&&hub.claims.some(c=>c.id===review.id)&&<ModalDialog className="cabinet-dialog" labelledBy="merit-review-title" busy={busy} onClose={()=>setReview(null)}><form className="workflow-dialog" onSubmit={e=>{e.preventDefault();void act('/merit-review',{id:review.id,version:review.version,decision,points:Number(points),reason});}}><div className="workflow-dialog-heading"><h2 id="merit-review-title">Проверить результат</h2><button type="button" disabled={busy} aria-label="Закрыть" onClick={()=>setReview(null)}><X/></button></div><p>{review.name} · {MERIT_LABELS[review.kind]}</p><p>{review.description}</p>{review.evidence&&<a href={review.evidence} target="_blank" rel="noreferrer">Открыть пост</a>}{review.project&&<div className="merit-proof"><h3>{review.project.title}</h3><p>{review.project.location} · {review.project.eventDate}</p><p>{review.project.description}</p>{review.project.links.map((link,i)=><a key={link} href={link} target="_blank" rel="noreferrer">Публикация по проекту {i+1}</a>)}</div>}{hub.claims.find(c=>c.id===review.id)?.version!==review.version&&<p className="journey-notice" role="status">Заявка уже изменилась. Закройте окно и откройте актуальную версию.</p>}<fieldset disabled={busy||hub.claims.find(c=>c.id===review.id)?.version!==review.version}><label>Решение<select className="pervik-input" value={decision} onChange={e=>setDecision(e.target.value as typeof decision)}><option value="approved">Начислить баллы</option><option value="rejected">Отклонить заявку</option></select></label>{decision==='approved'&&<label>Сколько баллов<input className="pervik-input" required type="number" min={1} max={1000000} step={1} value={points} onChange={e=>setPoints(e.target.value)}/></label>}<label>Основание решения<textarea className="pervik-input" required minLength={10} maxLength={1000} rows={3} value={reason} onChange={e=>setReason(e.target.value)}/></label>{error&&<p className="inline-error" role="alert">{error}</p>}<button type="submit" className="home-primary">{busy?'Сохраняем…':'Подтвердить решение'}</button></fieldset></form></ModalDialog>}
 {reverse&&user.role==='admin'&&<ModalDialog className="cabinet-dialog" labelledBy="merit-reverse-title" busy={busy} onClose={()=>setReverse(null)}><form className="workflow-dialog" onSubmit={e=>{e.preventDefault();void act('/merit-reverse',{id:reverse.id,reason});}}><h2 id="merit-reverse-title">Отменить ошибочное начисление</h2><p>{reverse.points} баллов будут сняты. История сохранится; затем можно подать исправленную заявку.</p><label>Почему нужна отмена<textarea className="pervik-input" required minLength={10} maxLength={1000} value={reason} onChange={e=>setReason(e.target.value)} disabled={busy}/></label>{error&&<p className="inline-error" role="alert">{error}</p>}<div className="journey-actions"><button type="button" className="journey-secondary" disabled={busy} onClick={()=>setReverse(null)}>Оставить начисление</button><button type="submit" className="journey-danger" disabled={busy}>Подтвердить отмену баллов</button></div></form></ModalDialog>}
 </section>;
}
