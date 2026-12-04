import {markup} from './rulebook.js';
import {playerText} from './player-text.js';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const text=(id,value)=>markup({id,texto:playerText(value??'')});
const fact=(label,value)=>value==null||value===''?'':`<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`;
const rules=(kind,item)=>item.descripcion?`<details class="epiphany-full-rules"><summary>Reglas completas de ${esc(item.nombre)}</summary>${text(kind+'-'+item.id,item.descripcion)}</details>`:'';
function effectCard(e){
 return `<section class="epiphany-effect" data-effect="${e.id}"><h4>${esc(e.nombre)}</h4><dl class="epiphany-facts">${fact('Coste mínimo del efecto',e.pl_minimo==null?'Sin especificar':e.pl_minimo+' PL')}${fact('Duración',e.intervalo_duracion)}${fact('Concentración',e.concentracion)}${fact('Mantenimiento',e.coste_mantenimiento)}${fact('Componentes',e.componentes)}</dl><div class="epiphany-base"><h5>Efecto</h5>${text('efecto-base-'+e.id,e.efecto_base||e.descripcion)}</div><div class="epiphany-scaling"><h5>Escalado${e.aspecto_escalable?' · '+esc(e.aspecto_escalable):''}</h5>${e.escalado_pendiente?'<p>Escalado pendiente de definición.</p>':e.pl_escalable?text('escalado-'+e.id,e.escalado_texto||'Sin detalle de escalado registrado.'):'<p>Este efecto no admite PL adicionales de Efecto.</p>'}</div>${e.restricciones?`<details><summary>Restricciones</summary>${text('restricciones-'+e.id,e.restricciones)}</details>`:''}${rules('efecto',e)}</section>`;
}
function trickCard(t){
 let costs=[];try{costs=JSON.parse(t.opciones_coste??'[]');}catch{}
 const resource=r=>r==='Mana'?'Maná':r;
 const cost=costs.length?costs.map(o=>`${o.nombre}: ${o.coste} ${resource(o.recurso)}${o.variable?' por unidad':''}`).join('\n'):t.coste_recurso==null?'Sin especificar':`${t.coste_recurso} ${resource(t.recurso)}`;
 return `<section class="epiphany-effect"><h4>${esc(t.nombre)}</h4><dl class="epiphany-facts">${fact('Coste',cost)}${fact('Acciones',t.nro_acciones_pa)}${fact('Alcance',t.alcance_texto)}${fact('Componentes',t.componentes)}${fact('Concentración',t.concentracion)}${fact('Duración',t.intervalo_duracion)}</dl>${text('truco-'+t.id,t.descripcion)}</section>`;
}
export function epiphanyDetails(ep,{open=false,owned=false,initial=false}={}){
 if(!ep)return '';
 const structured=Array.isArray(ep.efectos);
 return `<details class="list-item epiphany-detail" data-epiphany="${esc(ep.id)}" ${open?'open':''}><summary>${esc(ep.nombre)}${ep.escuela?' · '+esc(ep.escuela):''}${owned?' · Aprendida':''}</summary><article class="epiphany-rules"><dl class="epiphany-facts">${initial?fact('Concesión inicial','Sin gasto de XP'):''}${fact('Aprendizaje posterior',ep.costo_xp==null?'Sin coste de aprendizaje registrado':ep.costo_xp+' XP')}${fact('Flujo',ep.escuela)}</dl>${structured?`<p class="hint">El coste en PL mostrado corresponde al efecto. El coste total del Spellweave también depende de los demás componentes elegidos.</p><h3>Efectos</h3>${ep.efectos.map(effectCard).join('')||'<p>Sin efectos registrados.</p>'}${ep.trucos?.length?'<h3>Trucos</h3>'+ep.trucos.map(trickCard).join(''):''}${ep.misticas?.length?'<h3>Místicas</h3>'+ep.misticas.map(m=>`<section class="epiphany-effect"><h4>${esc(m.nombre)}</h4>${text('mistica-'+m.id,m.descripcion)}</section>`).join(''):''}${rules('epifania',ep)}`:text('epifania-'+ep.id,ep.descripcion)}</article></details>`;
}
