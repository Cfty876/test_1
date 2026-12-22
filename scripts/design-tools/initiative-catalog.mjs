// Run with Node 24 after changing the initiative cover library.
import { access, writeFile } from 'node:fs/promises';
import { INITIATIVE_COVERS, coverImage } from '../../src/utils/initiativeCovers.ts';

const folder = new URL('../../public/illustrations/initiatives/', import.meta.url);
const manifest = INITIATIVE_COVERS.map(theme => ({
  ...theme, ...coverImage(theme.id), full: `/illustrations/initiatives/3d/${theme.id}-1440.webp`,
}));
for (const { id } of manifest) {
  for (const width of [360, 750, 1440]) await access(new URL(`3d/${id}-${width}.webp`, folder));
}
const cards = manifest.map(({ label, full, src, srcSet }, index) => `    <li><a href="${full}">
      <img src="${src}" srcset="${srcSet}" sizes="(max-width: 680px) 46vw, (max-width: 1140px) 30vw, 350px"
        alt="" width="750" height="450" loading="${index < 6 ? 'eager' : 'lazy'}" decoding="async">
      <span>${label}<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 14 14 4M4 4h10v10"/></svg></span>
    </a></li>`).join('\n');
const html = `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Обложки инициатив — Первик</title>
  <style>
    @font-face{font-family:Book;src:url(/fonts/Pervye_Book.woff);font-display:swap}
    @font-face{font-family:Extended;src:url(/fonts/Pervye_Extended-Bold.woff);font-weight:700;font-display:swap}
    body{margin:0;background:#f7f7f6;color:#202124;font:18px/1.35 Book,sans-serif}
    main{max-width:1120px;margin:auto;padding:clamp(16px,4vw,48px)}
    header{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #ddd;padding-bottom:12px}
    a{color:inherit;text-decoration:none}
    header a{display:flex;align-items:center;min-height:44px;color:#dc0028}
    header a:first-child{font:700 24px Extended,sans-serif}
    h1{font:700 clamp(26px,5vw,54px)/1.12 Extended,sans-serif;letter-spacing:-.03em;margin:40px 0 26px}
    h1 span{display:inline-block;color:#dc0028;font-size:.55em;vertical-align:top}
    ul{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px;list-style:none;padding:0}
    li a{display:flex;flex-direction:column;height:100%;border-radius:20px;background:white;overflow:hidden}
    li a:hover, a:focus-visible{color:#dc0028;outline:2px solid #dc0028;outline-offset:2px}
    img{display:block;width:100%;height:auto}
    li span{display:flex;justify-content:space-between;align-items:center;gap:6px;padding:12px 20px 20px}
    svg{flex:none;color:#dc0028}
    @media(max-width:680px){
      ul{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
      li a{border-radius:14px}
      li span{font-size:15px;padding:8px 12px 14px;overflow-wrap:anywhere}
      svg{display:none}
      h1{margin:28px 0 20px}
    }
  </style>
</head>
<body>
<main>
  <header><a href="/">Первик</a><a href="/?view=initiatives">Все инициативы</a></header>
  <h1>Обложки инициатив <span>${manifest.length}</span></h1>
  <ul>
${cards}
  </ul>
</main>
</body>
</html>
`;
await writeFile(new URL('catalog.html', folder), html);
await writeFile(new URL('manifest.json', folder), JSON.stringify(manifest, null, 2) + '\n');
