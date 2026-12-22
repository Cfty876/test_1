# Обложки инициатив

15 иллюстраций в красно-белом стиле «Первых». Галерея доступна по адресу `/illustrations/initiatives/catalog.html`. Нажатие на карточку открывает крупную версию.

## Выбор

Изображение выбирают при одобрении заявки или в разделе «Направления и обложки инициатив». Изменять его могут администратор и сотрудники с правом рассмотрения заявок. Сохранённая обложка имеет приоритет над направлением. Заголовок и текст заявки на выбор не влияют.

При чтении старых записей `legacyCovers` в `src/utils/initiativeCovers.ts` сопоставляет снятые с выбора темы с близкими новыми. База при этом не меняется. Сервер принимает для нового выбора только 15 актуальных идентификаторов. Старые прямые ссылки на SVG сохранены для совместимости.

## Файлы

- `public/illustrations/initiatives/3d/` содержит WebP в размерах 360×216, 750×450 и 1440×864. В редакторе используются миниатюры, а для карточек и открытых публикаций размер выбирает браузер.
- После обновления списка и файлов выполните `node scripts/design-tools/initiative-catalog.mjs` в Node.js 24 для пересборки каталога и manifest.json.
- Прежний генератор SVG теперь пишет только в `design/archive/initiative-svg/`.

## Запросы для встроенного ImageGen

Для каждого изображения запрос составлен из вступления, описания сюжета и общего художественного задания. Фон непрозрачный.

### Вступление

Generate one landscape 3:2 website event cover illustration, matching set for the Russian youth movement Движение Первых. SUBJECT —

### Сюжеты

- **Конкурсы и награды** (`contest`) — A stunning glossy scarlet competition trophy cup with silver handles and a white five-point star relief centered on its front, accompanied by a single silver medal on a folded red and white ribbon. An exciting symbol of youth contests and awards.
- **Фестивали и праздники** (`festival`) — A joyful miniature outdoor festival pavilion with alternating scarlet and white striped peaked canopy, one red triangular pennant on top. A small bunch of three shiny red and white helium balloons tied to the right pole, a short diagonal line of scarlet pennants behind the canopy. City celebration.
- **Волонтёры и команда** (`volunteers`) — Two smooth solid friendly stylized team figurines in red vests over white shirts, white round heads, one slightly taller, standing shoulder to shoulder and raising their inner arms to high-five. A single bold scarlet glossy heart floats above their meeting hands. Abstract simplified sculptural silhouettes, no fingers, no faces, teamwork.
- **Спорт и турниры** (`sport`) — A large classic football made from rich red pentagonal and ivory hexagonal panels. At its side a smaller polished scarlet athletic running shoe with white laces and white sole. Clear clean accurate soccer ball geometry, sporty and dynamic.
- **Походы и маршруты** (`tourism`) — An adventurous red hiking backpack, two small silver buckles, white rolled foam camping mat lashed on top, a silver compass with red needle lying on a folded ivory paper trail map marked by a red dotted route in front. Stylized outdoor travel gear without writing.
- **Музыка и сцена** (`concert`) — A scarlet electric guitar with white pickguard leaning diagonally up to the right against a small red and ivory amplifier with silver speaker mesh. One bold ruby musical eighth note in the air near the guitar neck. Beautiful musical performance still life.
- **Творчество и дизайн** (`workshop`) — A sculpted ivory artist's palette with a graceful thumb hole and three thick dabs of scarlet, sunshine yellow and sky blue paint, paired with a wide paintbrush with a red handle and silver ferrule and paint-tipped bristles, a small open red paint pot. Lively but tidy workshop still life.
- **Фото и медиа** (`photography`) — A professional scarlet mirrorless camera in a three-quarter angle, large detailed graphite glass lens with a silver rim and beautiful reflections, red woven camera strap curled around the base. Two overlapping small instant-print photos beside it depicting simple stylized red mountains and sun. Distinct from paintbrush imagery.
- **Учёба и наука** (`education`) — A bright scarlet graduation mortarboard with a silky scarlet tassel falling down the near side, beside a rolled white diploma tied with a red satin bow and a large sharpened red pencil. One confident strong shape for learning and mentorship.
- **Технологии и IT** (`coding`) — An open scarlet notebook computer with a white keyboard and bright white screen facing the camera. On its screen exactly one bold red 3D programming symbol made of a left angle bracket, a diagonal slash and a right angle bracket. A matching red mouse at the front. No other screen detail.
- **Помощь животным** (`animals`) — A friendly little white puppy with expressive dark eyes, one tan ear and a red collar sitting inside the opening of a small white doghouse with a vivid red gabled roof. On the floor a red pet bowl with a white paw print. Compact, heartwarming rescue shelter scene, sophisticated playful 3D figurine.
- **Сбор вещей и продуктов** (`food`) — A white cardboard donation box with open flaps and a solid red heart icon on its front, neatly filled with a folded scarlet wool scarf, a red apple and a golden baguette. Minimal beautiful tactile details. A sign of collecting food and warm clothing for those in need.
- **Чистый город** (`cleanup`) — A pristine bright red outdoor street push broom with ivory bristles and a polished silver handle leaning diagonally beside a wide red dustpan catching two small maple leaves. Just behind them a small white city park bench. Emphasize the broom head and dustpan, simple cheerful neighborhood clean-up.
- **Озеленение** (`planting`) — A red metal watering can with silver sprinkler rose pointing towards a single young plant with three fresh green leaves in a glossy white planter with a scarlet base. Two water droplets fall onto the leaves. An intimate cheerful symbol of greening the city.
- **Раздельный сбор** (`recycling`) — A large, beautifully sculpted universally recognizable recycling loop of three folded continuous red arrows arranged in a triangle, standing upright. Beside it a single small glinting clear glass bottle with a red cap, and one rolled white newspaper held with a thin scarlet band without any printing. Minimal still life about sorting waste.

### Общее художественное задание

ART DIRECTION — premium contemporary 3D product illustration for a youth campaign. A compact, centered sculptural still life, bold unmistakable silhouette at small phone thumbnail size. Playful refined realistic materials, polished rounded bevels, finely detailed satin and lacquered surfaces. Palette dominated by bright vivid scarlet red (#e30029), pure porcelain white and restrained brushed silver details. Dynamic three-quarter view, slightly from above at about 20 degrees, long lens, focus sharp throughout. Softbox daylight from upper left. Very soft realistic contact shadows directly below on a completely seamless pure white #FFFFFF studio background from edge to edge, no horizon, no room. IMPORTANT leave ample white space around the whole subject, including at least 12% top and bottom padding. Keep the entire scene inside central 72% of width and 75% of height. Horizontal layout, no objects cropped. No text, numbers, watermarks, logos, extra unrelated decorations, confetti or background graphics. No display platform, no borders, no mockup, no collage. One iconic artwork only.
