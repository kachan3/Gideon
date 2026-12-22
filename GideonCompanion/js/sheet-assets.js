import {contentCard,contentEscape as esc} from './content.js';
export function metric(label,value,detail=''){return `<div class="metric"><span>${esc(label)}</span><strong>${esc(value)}</strong><span>${esc(detail)}</span></div>`;}
export function skillCard(skill,{open=false,preview=false}={}){
 const nameDetail=`Nivel ${Math.floor(skill.valor/10)} : ${skill.valor}%`;
 const card=contentCard(skill,{open,type:skill.tipo,classes:'content-skill',nameDetail});
 return `<div class="content-skill-row">${card}<button type="button" class="skill-roll" ${preview?'disabled ':''}data-roll-skill="${esc(skill.id)}" aria-label="Tirar ${esc(skill.nombre)} al ${esc(skill.valor)}%">Tirar</button></div>`;
}
