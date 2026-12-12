import {markup} from './rulebook.js';
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export const isManifestation=action=>['Intervención','Milagro'].includes(action.tipo);
export function devotionCard(entry,{prayer=false}={}){
 const timing=entry.es_reaccion?(entry.nro_acciones_pa?`${entry.nro_acciones_pa} PA o 1 reacción`:'1 reacción'):`${entry.nro_acciones_pa} PA`;
 const costs=prayer?['Plegaria diaria']:[timing,...(entry.coste_mana?[`${entry.coste_mana} PM`]:[]),...(entry.coste_omen?[`${entry.coste_omen} Omen`]:[])];
 const facts=prayer?[['Activación',entry.activacion],['Tirada',entry.tirada],['Duración',entry.duracion]]:[];
 const text=prayer?entry.descripcion:entry.descripcion.replace(/^\*\*Coste:\*\*[^\n]*(?:\n\s*)?/,'');
 const access=entry.acceso&&entry.acceso!=='Inicial'?`<span class="tag">${esc(entry.acceso)}${entry.costo_xp!=null?' · '+esc(entry.costo_xp)+' XP':''}</span>`:'';
 return `<details class="devotion-card" data-devotion-capacity="${esc(entry.codigo??((prayer?'plegaria-':'accion-')+entry.id))}">
  <summary><strong>${esc(entry.nombre)}</strong><span class="devotion-costs">${costs.map(cost=>`<span class="tag">${esc(cost)}</span>`).join('')}${access}</span></summary>
  ${facts.length?`<dl class="devotion-facts">${facts.map(([name,value])=>`<div><dt>${esc(name)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>`:''}
  <div class="player-description">${markup({id:(prayer?'plegaria-':'accion-')+entry.id,texto:text})}</div>
  ${entry.fuentes?.length?`<small>Fuente: ${esc(entry.fuentes.join(', '))}</small>`:''}
 </details>`;
}

export function devotionGroups({plegarias=[],intervenciones=[],milagros=[]}){
 return `<div class="devotion-groups">${[['Plegarias',plegarias,true],['Intervenciones',intervenciones,false],['Milagros',milagros,false]].filter(([,entries])=>entries.length).map(([title,entries,prayer])=>
  `<section class="devotion-group" aria-label="${title}"><h3>${title} <span class="tag">${entries.length}</span></h3>${entries.map(entry=>devotionCard(entry,{prayer})).join('')}</section>`).join('')}</div>`;
}

export function devotionRules(){
 return `<details class="devotion-rules"><summary>Cómo se manifiestan</summary><p>Al amanecer o al concluir un descanso largo, entonás la plegaria de tu Dogma. Solo podés mantener <strong>una Plegaria activa</strong> simultáneamente. No consume maná continuo y dura la jornada o hasta el siguiente descanso largo.</p><p>Manifestar una Intervención cuesta <strong>2 PM</strong>. Manifestar un Milagro cuesta <strong>5 PM y 1 Omen</strong>. Cada capacidad indica sus acciones o reacción y las condiciones para usarla.</p></details>`;
}

export function dogmaPreview(option){
 if(!option)return '';
 if(!option.repertorio)return markup({id:'senda-opcion-'+option.id,texto:option.descripcion});
 const intro=markup({id:'dogma-'+option.id,texto:option.descripcion.split(/\n\n## /)[0]});
 const initial={},advanced={};
 for(const [key,entries] of Object.entries(option.repertorio)){
  initial[key]=entries.filter(e=>e.acceso==='Inicial');
  advanced[key]=entries.filter(e=>e.acceso!=='Inicial');
 }
 return `${intro}${devotionRules()}${devotionGroups(initial)}${Object.values(advanced).some(a=>a.length)?`<details class="devotion-advanced"><summary>Opciones de grados superiores</summary><p class="muted">Se consultan por separado del repertorio inicial.</p>${devotionGroups(advanced)}</details>`:''}`;
}
