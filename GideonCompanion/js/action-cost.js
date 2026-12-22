// Render only explicit action costs. Never scan descriptions or infer a cost from a missing value.
const escape=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const costPattern=/(?<![\w.,])(?:(?:[1-9]\d*\s*(?:PA\s+)?(?:[-–—]|o)\s*[1-9]\d*|[1-9]\d*|X)\s*(?:PA|acción|acciones)|(?:1\s+)?reacción|acción gratuita|gratis|variable)\b/giu;
function symbol(label){
 const text=label.toLowerCase();
 if(text.includes('reacción'))return ['bolt'];
 if(text==='gratis'||text==='acción gratuita')return ['circle'];
 const count=text.match(/^(\d+)\s*(?:pa|acci)/)?.[1];
 if(!count)return ['outline','X'];
 return Number(count)<=3?[['','one','two','three'][Number(count)]]:['outline',count];
}
function glyph(label){
 const [icon,inside]=symbol(label);
 const number=inside?`<b>${inside}</b>`:'';
 return `<span aria-hidden="true" class="action-icon action-icon-${icon}">${number}</span>`;
}
function formatted(label){
 const pair=label.match(/^(\d+)\s*(?:PA\s+)?([-–—]|o)\s*(\d+)\s*(?:PA|acciones)$/i);
 if(pair&&(pair[2].toLowerCase()==='o'||Number(pair[3])===Number(pair[1])+1)){
  const title=pair[1]+' o '+pair[3]+' PA';
  return `<span class="action-cost action-choice" role="img" aria-label="${title}" title="${title}">${glyph(pair[1]+' PA')}<span aria-hidden="true">O</span>${glyph(pair[3]+' PA')}</span>`;
 }
 return `<span class="action-cost">${glyph(label)}${escape(label)}</span>`;
}
export function actionCost(value){
 const text=String(value??'');
 let html='',start=0;
 for(const match of text.matchAll(costPattern)){
  html+=escape(text.slice(start,match.index))+formatted(match[0]);
  start=match.index+match[0].length;
 }
 return html+escape(text.slice(start));
}
export const actionKey=['1 PA','2 PA','3 PA','1 reacción','Acción gratuita','X PA','4 PA','2 o 3 PA'];

export function actionBadge(value){
 const text=String(value).trim();
 const matches=[...text.matchAll(costPattern)];
 if(!matches.length||text.includes('#'))return '';
 // Only promote complete costs and their explicit qualifiers.
 const shape=text.replace(costPattern,'#');
 if(!/^(?:normalmente )?#(?: o #| o parte de un ataque|, 1×\/turno)?$/i.test(shape))return '';
 if(shape==='#'&&/^(\d+)\s*(?:PA\s+)?([-–—]|o)\s*(\d+)\s*(?:PA|acciones)$/i.test(text)){
  const choice=formatted(text);
  if(choice.includes('action-choice'))return choice;
 }
 const label=escape(text).replaceAll('"','&quot;');
 let i=0;
 const icons=escape(shape).replace(/#/g,()=>glyph(matches[i++][0])).replace(' o <span',' <span aria-hidden="true">O</span> <span');
 return `<span class="action-cost" role="img" title="${label}" aria-label="${label}">${icons}</span>`;
}
