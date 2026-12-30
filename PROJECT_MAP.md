# Первик · Екатеринбург

Рабочая папка `D:\Projects\pervik-city-restored`. Городской репозиторий [Cfty876/test_1](https://github.com/Cfty876/test_1). Проект лагеря находится отдельно. Не подменяй рабочий сайт старой копией или макетом из `design/prototype`.

## Где менять

Пути к компонентам указаны от `src/components/`, к стилям от `src/styles/`. Порядок импорта стилей задаёт `src/main.tsx`. Экраны и переходы собраны в `src/App.tsx`.

| Задача | Компоненты | Стили |
| --- | --- | --- |
| Главная, панорама, объявления | HomeView, CityPanorama, HomeSections | public/city.css, public/landing.css |
| Меню и шапка | Topbar, HomeNavigation, MobileBottomNav | public/city.css, base/mobile.css |
| Вход | LoginModal, ModalDialog | forms/login.css |
| Идея и активист | ApplicationFormView, DirectionInput, PhoneInput, FormFeedback | forms/applications.css, forms/forms-feedback.css |
| Статус и доработка | SuccessView, ApplicationTrackingView | public/journey.css |
| Каталог и карточка инициативы | InitiativeCatalog, InitiativeCard, InitiativePage | base/experience.css |
| Заявки и база | DashboardView, ApplicationInbox, BaseRegistry, DirectionControls | workspace/admin.css, public/directions.css |
| Школы, профиль, Совет | SchoolMemberPortal, ProfileView, CouncilNavigation | workspace/ |
| Техработы | SiteAccessGate, MaintenanceControl | system/maintenance.css |

## Данные

- В `src/utils/movementDirections.ts` находятся 12 направлений, словарь и правила распознавания. В `participantDirections.ts` лежат фильтры. В `initiativeDirections.ts` остались четыре группы каталога.
- Формы отправляют исходные теги в `server/platformApi.ts`. Неизвестные формулировки сохраняются. Авторизация в `server/authApi.ts`, хранилище в `server/platformStore.ts`, публикация инициатив в `server/initiativeProjection.ts`.
- Иллюстрации города в `public/brand/`, направления в `public/illustrations/directions/`. Материалы проекта в `docs/project/`, эксплуатация в DOCKER.md и PRODUCTION.md.

## Локальная работа

1. Проверь [статус платформы](http://127.0.0.1:3000/api/platform/site-status). При ошибке хранилища проверь Docker Desktop и `npm run db:status`. Для запуска настроенной базы используй `npm run db:up`.
2. Если сайт уже доступен, не запускай второй экземпляр. Для запуска из рабочей папки используй `npm run dev -- --host 127.0.0.1 --strictPort`. Порт 3001 может показывать другую сборку.
3. [Главная](http://127.0.0.1:3000/) · [Инициатива](http://127.0.0.1:3000/?view=form&kind=initiative) · [Активист](http://127.0.0.1:3000/?view=form&kind=activist).
4. Проверка типов через `npm run lint`, сборка через `npm run build`. При переносах проверяй старые и новые пути вместе. Не публикуй локальные настройки, данные и ключи.
