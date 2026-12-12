import {markup} from './rulebook.js';
export const contentEscape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const esc=contentEscape;
// Fallbacks accept SQL rows too, for small isolated views and pending choices.
export function contentData(row,{type}={}){
 if(row?.contenido)return row.contenido;
 const datos=[];const fact=(nombre,valor)=>{if(valor!=null&&valor!=='')datos.push({nombre,valor:String(valor)});};
 if(row?.nro_acciones_pa!=null)fact('Acciones',row.coste_texto??(row.es_reaccion?(row.nro_acciones_pa?row.nro_acciones_pa+' PA o 1 reacción':'1 reacción'):row.nro_acciones_pa+' PA'));
 for(const [key,label,unit] of [['costo_xp','Adquisición',' XP'],['coste_mana','Coste de Maná',' PM'],['coste_stamina','Coste de Stamina',' Stamina'],['coste_omen','Coste de Omen',' Omen'],['activacion','Activación',''],['tirada','Tirada',''],['duracion','Duración',''],['intervalo_duracion','Duración',''],['componentes','Componentes',''],['concentracion','Concentración',''],['pl_minimo','Coste mínimo del efecto',' PL'],['coste_pl','Coste',' PL']])if(row?.[key]!=null)fact(label,row[key]+unit);
 return {id:(type??row?.tipo??'contenido')+':'+(row?.id??row?.codigo),nombre:row?.nombre??row?.intervalo??'',tipo:type??row?.tipo??'Contenido',texto:type==='Efecto mágico'?(row?.efecto_base??row?.descripcion??''):(row?.descripcion??row?.efecto_base??''),datos,etiquetas:row?.etiquetas??[],requisitos:[],secciones:row?.escalado_texto?[{nombre:'Escalado',texto:row.escalado_texto}]:[]};
}
export function contentCard(row,{type,open=false,collapsible=true,classes='',attributes={},facts=[],status='',body='',footer='',heading=4}={}){
 if(!row)return '';
 const c=contentData(row,{type}),tag=collapsible?'details':'article',attrs=Object.entries(attributes).map(([key,value])=>` ${esc(key)}="${esc(value)}"`).join('');
 const data=[...(c.datos??[]),...facts.map(([nombre,valor])=>({nombre,valor}))].filter(f=>f.valor!=null&&f.valor!=='');
 const badges=(c.datos??[]).filter(f=>['Acciones','Adquisición','Coste','Coste de Maná','Coste de Stamina','Coste de Omen'].includes(f.nombre));
 const title=`<span class="content-name">${esc(c.nombre)}</span><span class="content-kind">${esc(c.tipo)}</span>${status?`<span class="content-status">${esc(status)}</span>`:''}${badges.length?`<span class="content-summary-facts">${badges.map(f=>`<span>${esc(f.valor)}</span>`).join('')}</span>`:''}`;
 const header=collapsible?`<summary class="content-heading">${title}</summary>`:`<header class="content-heading"><h${heading}>${esc(c.nombre)}</h${heading}><span class="content-kind">${esc(c.tipo)}</span>${status?`<span class="content-status">${esc(status)}</span>`:''}</header>`;
 const text=c.texto?markup({id:c.id,texto:c.texto}):'';
 return `<${tag} class="content-card ${esc(classes)}" data-content="${esc(c.id)}" data-content-type="${esc(c.tipo)}"${attrs}${collapsible&&open?' open':''}>${header}<div class="content-body">
  ${c.etiquetas?.length?`<div class="content-traits">${c.etiquetas.map(t=>`<span class="content-trait">${esc(t)}</span>`).join('')}</div>`:''}
  ${data.length?`<dl class="content-facts">${data.map(f=>`<div><dt>${esc(f.nombre)}</dt><dd>${esc(f.valor)}</dd></div>`).join('')}</dl>`:''}
  ${c.requisitos?.length?`<div class="content-requirements"><strong>Requisitos</strong> ${esc(c.requisitos.join(' · '))}</div>`:''}
  ${text?`<div class="content-effect player-description">${text}</div>`:''}
  ${(c.secciones??[]).map(s=>s.plegable?`<details class="content-section"><summary>${esc(s.nombre)}</summary>${markup({id:c.id,texto:s.texto})}</details>`:`<section class="content-section"><h${heading+1}>${esc(s.nombre)}</h${heading+1}>${markup({id:c.id,texto:s.texto})}</section>`).join('')}
  ${body}${footer?`<div class="content-controls">${footer}</div>`:''}</div></${tag}>`;
}
