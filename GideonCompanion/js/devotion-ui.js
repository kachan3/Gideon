import {contentCard} from './content.js';
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export const isManifestation=action=>['Intervención','Milagro'].includes(action.tipo);
export function devotionCard(entry,{prayer=false}={}){
<<<<<<< HEAD
 return contentCard(entry,{type:prayer?'Plegaria':entry.tipo,classes:'devotion-card',attributes:{'data-devotion-capacity':entry.codigo??((prayer?'plegaria-':'accion-')+entry.id)},facts:entry.acceso?[['Acceso',entry.acceso]]:[],footer:entry.fuentes?.length?'<small>Fuente: '+esc(entry.fuentes.join(', '))+'</small>':''});
=======
 return contentCard(entry,{type:prayer?'Plegaria':entry.tipo,classes:'devotion-card',attributes:{'data-devotion-capacity':entry.codigo??((prayer?'plegaria-':'accion-')+entry.id)},status:entry.acceso&&entry.acceso!=='Inicial'?entry.acceso:'',footer:entry.fuentes?.length?'<small>Fuente: '+esc(entry.fuentes.join(', '))+'</small>':''});
>>>>>>> db6edc9596054db82638d858741f56996623ff74
}

export function devotionGroups({plegarias=[],intervenciones=[],milagros=[]}){
 return `<div class="devotion-groups">${[['Plegarias',plegarias,true],['Intervenciones',intervenciones,false],['Milagros',milagros,false]].filter(([,entries])=>entries.length).map(([title,entries,prayer])=>
  `<section class="devotion-group" aria-label="${title}"><h3>${title} <span class="tag">${entries.length}</span></h3>${entries.map(entry=>devotionCard(entry,{prayer})).join('')}</section>`).join('')}</div>`;
}

export function devotionRules(entry){
 return entry?contentCard(entry,{type:'Rasgo',classes:'devotion-rules'}):'';
}

export function dogmaPreview(option){
 if(!option)return '';
 if(!option.repertorio)return contentCard(option,{type:'Rasgo',open:true});
 const intro=contentCard(option,{type:'Rasgo'});
 const initial={},advanced={};
 for(const [key,entries] of Object.entries(option.repertorio)){
  initial[key]=entries.filter(e=>e.acceso==='Inicial');
  advanced[key]=entries.filter(e=>e.acceso!=='Inicial');
 }
 return `${intro}${devotionRules(option.reglas_devocion)}${devotionGroups(initial)}${Object.values(advanced).some(a=>a.length)?`<details class="devotion-advanced"><summary>Opciones de grados superiores</summary><p class="muted">Se consultan por separado del repertorio inicial.</p>${devotionGroups(advanced)}</details>`:''}`;
}
