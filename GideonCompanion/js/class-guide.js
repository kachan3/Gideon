import {contentCard} from './content.js';
import {epiphanyDetails} from './epiphany-card.js';
import {pathSummary} from './path-ui.js';
import {schoolSkill} from './magic-rules.js';

const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pathImages={'Senda del Arcanista':'Arcanist.jpg','Senda del Berserker':'Berserker.jpg','Senda del Hierofante':'Hierophant.jpg','Senda del Honor':'Honor.jpg','Senda de la Oscuridad':'Silente.png','Senda del Valor':'Valor.jpg'};
export function flowGuide(c){
 const flows=c?.flujos??[];
 return flows.length?'<section class="flow-guide"><h3>Los seis flujos arcanos</h3><div class="flow-grid">'+flows.map(f=>contentCard(f,{type:'Habilidad'})).join('')+'</div></section>':'';
}
export {epiphanyDetails} from './epiphany-card.js';
export function selectedEpiphany(c,d){
 const value=d.elecciones_rasgos?.epifania;
 const option=c.elecciones_rasgos?.find(e=>e.tipo==='Epifania')?.opciones.find(o=>String(o.id)===String(value));
 return option?c.epifanias.find(e=>e.id===(option.referencia_id??option.id)):null;
}
export function epiphanyRecommendations(c,d,{pool=false}={}){
 const ep=selectedEpiphany(c,d);if(!ep)return '';
 const skill=schoolSkill(c,ep.escuela),parent=c.skills.find(s=>s.id===skill?.padre_id);
 return `<aside class="epiphany-advice" data-epiphany-advice><h3>Recomendación · ${esc(ep.nombre)}</h3><p>${pool?`Priorizá un bono de combate en <strong>${esc(skill?.nombre??ep.escuela)}</strong> para mejorar las tiradas de esta Epifanía.`:`Asigná un valor alto a <strong>${esc(parent?.nombre??'Arcana')}</strong>: de este atributo parte <strong>${esc(skill?.nombre??ep.escuela)}</strong>, el flujo de tu Epifanía. En el reparto de habilidades podés reforzarlo con un bono de combate.`}</p><p class="muted">Estas recomendaciones te orientan; elegís libremente tus valores.</p></aside>`;
}
export function markRecommendedSkills(root,c,d){
 root.querySelectorAll('.epiphany-recommended').forEach(el=>el.classList.remove('epiphany-recommended'));
 const ep=selectedEpiphany(c,d),skill=ep&&schoolSkill(c,ep.escuela);if(!skill)return;
 root.querySelector(`[data-skill-row="${skill.id}"]`)?.classList.add('epiphany-recommended');
 root.querySelector(`[name="attr_${skill.padre_id}"]`)?.closest('label')?.classList.add('epiphany-recommended');
}
export function classGuide(c,d){
 const path=c.clases.find(p=>p.id===d.clase_id);
 const cards=c.clases.map(p=>{const image=pathImages[p.nombre];return `<button type="button" class="class-card ${p.id===d.clase_id?'selected':''}" data-class-id="${p.id}" aria-pressed="${p.id===d.clase_id}">${image?`<img src="src/${image}" alt="Ilustración de ${esc(p.nombre)}" loading="lazy">`:''}<span><strong>${esc(p.nombre)}</strong><small>${esc(p.descripcion)}</small></span></button>`;}).join('');

 return `<div class="class-cards" aria-label="Clases disponibles">${cards}</div>${path?`<section class="class-gameplay"><h3>Cómo se juega</h3><p>${esc(path.descripcion)}</p></section>`:''}${pathSummary(c,d)}${path?.nombre==='Senda del Arcanista'?flowGuide(c):''}`;
}
export function arcanistSheet(c,p){
 if(!p.sendas.some(s=>s.nombre==='Senda del Arcanista'))return '';
 const learned=new Set(p.adquisiciones.filter(a=>a.epifania_id).map(a=>a.epifania_id));
 const epiphanies=c.epifanias.filter(e=>learned.has(e.id));
 return `<section class="panel" data-arcanist-guide><h2>Repertorio del Arcanista</h2><p>Las Epifanías aprendidas te conceden los siguientes efectos, trucos y místicas.</p>${epiphanies.map(e=>epiphanyDetails(e,{owned:true})).join('')||'<p class="muted">Elegí tu Epifanía inicial en Elecciones de Rasgos.</p>'}${flowGuide(c)}<details><summary>Consultar otras Epifanías</summary>${c.epifanias.filter(e=>!learned.has(e.id)&&!(/placeholder/i.test(e.descripcion))).map(e=>epiphanyDetails(e)).join('')}</details></section>`;
}
