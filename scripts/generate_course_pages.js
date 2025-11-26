const fs = require('fs');
const path = require('path');

function slugify(s){
  return String(s||'').toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
}

const ROOT = path.join(__dirname, '..');
const DB = path.join(ROOT, 'db.json');
const OUT_DIR = path.join(ROOT, 'courses');

if(!fs.existsSync(DB)){
  console.error('db.json not found at', DB);
  process.exit(1);
}

if(!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

const raw = fs.readFileSync(DB,'utf8');
const jd = JSON.parse(raw);
const courses = jd.courses || [];

function makeHead(title){
  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${title} — Work Talents</title>
  <link rel="stylesheet" href="../styles.css">
</head>
<body>
  <header>
    <div class="header-inner">
      <div class="header-brand">
        <div style="display:inline-block;vertical-align:middle">
          <h1 class="site-title">Work Talents</h1>
          <p class="site-sub">Transformando trabalhadores em profissionais capacitados.</p>
        </div>
      </div>
      <div class="right"><nav><a href="../index.html">Voltar ao site</a></nav></div>
    </div>
  </header>
  <main class="container">
`;
}

function makeFooter(){
  return `  </main>
  <footer>
    <p>&copy; 2025 Work Talents. Todos os direitos reservados.</p>
  </footer>
</body>
</html>`;
}

function renderCourse(c){
  const title = c.title || 'Curso';
  const desc = c.description || '';
  const level = c.level || '';
  const duration = c.duration || '';
  const prereq = c.prerequisites || '';
  const keywords = Array.isArray(c.keywords) ? c.keywords.join(', ') : (c.keywords||'');
  const image = c.image ? `../images/${c.image}` : '';

  let html = makeHead(escapeHtml(title));
  html += `<section class="section"><div class="card"><h2>${escapeHtml(title)}</h2>`;
  if(image) html += `<div style="margin-bottom:12px"><img src="${image}" alt="${escapeHtml(title)}" style="max-width:360px;display:block;border-radius:8px"></div>`;
  if(level) html += `<p><strong>Nível:</strong> ${escapeHtml(level)}</p>`;
  if(duration) html += `<p><strong>Duração:</strong> ${escapeHtml(duration)}</p>`;
  if(prereq) html += `<p><strong>Pré-requisitos:</strong> ${escapeHtml(prereq)}</p>`;
  if(keywords) html += `<p><strong>Palavras-chave:</strong> ${escapeHtml(keywords)}</p>`;
  html += `<div style="margin-top:12px">${formatDescriptionHtml(desc)}</div>`;

  // lessons
  if(Array.isArray(c.lessons) && c.lessons.length){
    html += '<h3 style="margin-top:18px">Aulas</h3><ol>';
    c.lessons.forEach(ls=>{
      const t = ls.title || 'Aula';
      const content = ls.content || '';
      if(ls.url){
        html += `<li><a href="${escapeAttr(ls.url)}" target="_blank">${escapeHtml(t)}</a>` + (content?` - ${escapeHtml(summary(content,200))}`:'') + `</li>`;
      }else{
        html += `<li>${escapeHtml(t)}` + (content?` - ${escapeHtml(summary(content,200))}`:'') + `</li>`;
      }
    });
    html += '</ol>';
  }

  html += '</div></section>' + makeFooter();
  return html;
}

function formatDescriptionHtml(desc){
  if(!desc) return '';
  const parts = desc.split('\n\n').map(p=>p.trim()).filter(Boolean);
  return parts.map(p=> {
    const idx = p.indexOf(':');
    if(idx>0){ const label=p.slice(0,idx+1); const rest=p.slice(idx+1).trim(); return `<p><strong>${escapeHtml(label)}</strong> ${escapeHtml(rest)}</p>`; }
    return `<p>${escapeHtml(p)}</p>`;
  }).join('');
}

function escapeHtml(s){ return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }
function escapeAttr(s){ return String(s||'').replace(/"/g,'&quot;'); }
function summary(s,n){ return String(s||'').slice(0,n) + (s && s.length>n ? '…':''); }

// generate pages
const indexItems = [];
courses.forEach(c=>{
  const slug = slugify(c.slug || c.title || ('course-' + (c.id||Date.now())));
  const filename = slug ? (slug + '.html') : ('course-' + (c.id||Date.now()) + '.html');
  const outPath = path.join(OUT_DIR, filename);
  const content = renderCourse(c);
  fs.writeFileSync(outPath, content, 'utf8');
  console.log('Wrote', outPath);
  indexItems.push({ title: c.title || filename, filename });
});

// write index
const idxHtml = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /><title>Cursos — Work Talents</title><link rel="stylesheet" href="../styles.css"></head><body><header><div class="header-inner"><div class="header-brand"><h1 class="site-title">Work Talents</h1></div><div class="right"><nav><a href="../index.html">Voltar ao site</a></nav></div></div></header><main class="container"><section class="section"><h2>Todos os cursos</h2><div class="card"><ul>` + indexItems.map(i=>`<li><a href="${i.filename}">${escapeHtml(i.title)}</a></li>`).join('\n') + `</ul></div></section></main><footer><p>&copy; 2025 Work Talents. Todos os direitos reservados.</p></footer></body></html>`;
fs.writeFileSync(path.join(OUT_DIR,'index.html'), idxHtml, 'utf8');
console.log('Wrote', path.join(OUT_DIR,'index.html'));

console.log('Generated', indexItems.length, 'course pages in', OUT_DIR);

// end
