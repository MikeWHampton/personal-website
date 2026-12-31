// Fills the page templates with content and writes the finished site to dist/.
// Set CONTACT_EMAIL to show an email button.
import {readFileSync as read,writeFileSync as write,cpSync,rmSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {projects,jobs,more,art,palettes,scene,roadtruck} from './src/content.mjs';
rmSync('dist',{recursive:true,force:true});cpSync('src','dist',{recursive:true});rmSync('dist/content.mjs');
if(existsSync('public'))cpSync('public','dist',{recursive:true});
const contact=process.env.CONTACT_EMAIL;
const parts={scene,roadtruck,
email:contact?`<a class="btn" href="mailto:${contact}">${contact}</a>`:'',
emailtext:contact?`<a href="mailto:${contact}">${contact}</a> · `:'',
projects:projects.map(([k,title,big,label,text,tools,repo])=>`<article class="card"><svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid ${k=='race'?'meet':'slice'}" aria-hidden="true">${art[k](palettes[k])}</svg><div><h3>${title}</h3><b>${big}</b><span>${label}</span><p>${text}</p>${repo?`<a class="code" href="https://github.com/MikeWHampton/${repo}">See the code<span class="vh"> for ${title}</span></a>`:''}<small>${tools}</small></div></article>`).join('\n'),
more:more.map(([t,d])=>`<div><dt>${t}</dt><dd>${d}</dd></div>`).join('\n'),
jobs:jobs.map(([when,where,what])=>`<li><time>${when}</time><i></i><div><h3>${where}</h3><p>${what}</p></div></li>`).join('\n'),
pdf:existsSync('public/Mike-Hampton-resume.pdf')?'<a class="btn no-print" href="Mike-Hampton-resume.pdf">Download PDF</a>':''};
// The ?v= on styles, scripts and icons changes with their content, so browsers never mix an old copy with a new page
for(const f of ['index.html','resume.html'])write('dist/'+f,read('dist/'+f,'utf8').replace(/\{\{(\w+)\}\}/g,(_,k)=>parts[k]).replace(/"(styles\.css|main\.js|favicon\.svg|favicon\.ico|apple-touch-icon\.png)"/g,(_,f)=>`"${f}?v=${createHash('sha256').update(read('dist/'+f)).digest('hex').slice(0,8)}"`));
write('dist/robots.txt','User-agent: *\nAllow: /\nSitemap: https://www.mikewhampton.com/sitemap.xml\n');
write('dist/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['','resume.html'].map(p=>`<url><loc>https://www.mikewhampton.com/${p}</loc></url>`).join('')}</urlset>\n`);
