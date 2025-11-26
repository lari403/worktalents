const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

function rmrf(p){ if(fs.existsSync(p)){ fs.rmSync(p, { recursive: true, force: true }); } }
function mkdir(p){ if(!fs.existsSync(p)) fs.mkdirSync(p, { recursive: true }); }
function copyFile(src,dest){ mkdir(path.dirname(dest)); fs.copyFileSync(src,dest); }
function copyDir(src,dest){ if(!fs.existsSync(src)) return; mkdir(dest); for(const name of fs.readdirSync(src)){ const s = path.join(src,name); const d = path.join(dest,name); const stat = fs.statSync(s); if(stat.isDirectory()) copyDir(s,d); else copyFile(s,d); } }

console.log('> build_static starting');
// remove old dist
rmrf(DIST);
mkdir(DIST);

// 1) generate course pages
console.log('> generating course pages');
try{ execSync('node ./scripts/generate_course_pages.js', { stdio: 'inherit' }); }catch(e){ console.error('generate_course_pages failed', e.message); }

// 2) copy general files
const filesToCopy = ['index.html','styles.css','db.json','README.md','favicon.ico','gestor.html','auth.html','feedback.html','seguranca-trabalho-fixed.html','seguranca-nivelamento.html'];
for(const f of filesToCopy){ const src = path.join(ROOT,f); if(fs.existsSync(src)){ copyFile(src, path.join(DIST,f)); console.log('copied', f); } }

// 3) copy folders
['scripts','images','courses'].forEach(d=>{ const src = path.join(ROOT,d); const dest = path.join(DIST,d); if(fs.existsSync(src)){ copyDir(src,dest); console.log('copied dir', d); } });

// 4) create .nojekyll to avoid Jekyll processing on GitHub Pages
fs.writeFileSync(path.join(DIST,'.nojekyll'),'','utf8');

console.log('> build_static finished. dist/ ready with contents:');
console.log(fs.readdirSync(DIST));

// small note for user
console.log('\nNext: upload the `dist/` folder to your host or push to gh-pages branch for GitHub Pages.');
