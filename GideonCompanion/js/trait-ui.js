import {contentCard} from './content.js';
import {originTraits} from './trait-rules.js';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function originTraitEditor(c,d){
 const traits=originTraits(c,d,{includeLineage:false});if(!traits.length)return '';
 return `<section class="profession-summary"><h3>Rasgos de origen · Dedicación y Nacimiento</h3><p class="hint">Se incorporan automáticamente a tu personaje. El oficio elegido también es un Rasgo de origen.</p>${traits.map(r=>contentCard(r,{type:"Rasgo",facts:[["Origen",r.origenes.join(" · ")]]})).join('')}</section>`;
}
export function traitSheet(p,c){
 if(!p.rasgos?.length)return '';
 const names={BonoSkill:'Bono',MinimoSkill:'Mínimo',Mitigacion:'Mitigación',Resistencia:'Resistencia',Debilidad:'Debilidad',Movimiento:'Velocidad',Regla:'Regla particular',TiradaNE:'NE adicional',Salvataje:'Salvataje',XPInicial:'XP inicial'};
 const markup=r=>contentCard(r,{type:'Rasgo',facts:[['Origen',(r.fuentes??[]).join(', ')]],body:r.modificadores.filter(m=>m.tipo!=='Regla').map(m=>'<p>'+esc(names[m.tipo])+': '+esc(c.skills.find(s=>s.id===m.skill_id)?.nombre??m.objetivo)+' '+(['BonoSkill','TiradaNE','Mitigacion'].includes(m.tipo)&&m.valor>=0?'+':'')+m.valor+(m.unidad?' '+esc(m.unidad):'')+(m.fase==='Creacion'?' · al crear el personaje':'')+(m.condicion!=='Siempre'?' · Condición: '+esc(m.condicion):'')+'</p>').join('')});
 const dogmas=new Set((p.elecciones_senda??[]).flatMap(q=>q.opciones.filter(o=>o.id===q.opcion_id&&o.repertorio).map(o=>o.rasgo_id)));
 const origins=p.rasgos.filter(r=>r.origenes?.length),others=p.rasgos.filter(r=>!r.origenes?.length&&!(p.rasgos_senda&&r.sendas?.length)&&!dogmas.has(r.id));
 return `${origins.length?`<section class="panel" data-origin-traits><h2>Rasgos de origen</h2><p class="hint">Concedidos por tu linaje, Dedicación, Nacimiento y oficio. No consumen XP.</p>${origins.map(markup).join('')}</section>`:''}${others.length?`<details class="panel"><summary>Otros Rasgos activos · ${others.length}</summary>${others.map(markup).join('')}</details>`:''}`;
}
