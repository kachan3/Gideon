import fs from 'node:fs/promises';
import {FileBlob,SpreadsheetFile} from '@oai/artifact-tool';
const input='50_Herramientas/Matriz_Componentes_Spellcasting.xlsx',dir='outputs/scaling-review';
const wb=await SpreadsheetFile.importXlsx(await FileBlob.load(input));
if(process.argv.includes('--inspect')){
 console.log((await wb.inspect({kind:'sheet',include:'id,name',maxChars:2000})).ndjson);
 const img=await wb.render({sheetName:'3_Shapes',range:'A1:D5',scale:1.5,format:'png'});await fs.writeFile(dir+'/before.png',new Uint8Array(await img.arrayBuffer()));
 process.exit(0);
}
const col=n=>{let s='';for(;n;n=Math.floor((n-1)/26))s=String.fromCharCode(65+(n-1)%26)+s;return s;};
const updates=[];
function append(sheetName,start,rows){
 const sh=wb.worksheets.getItem(sheetName),end=start+4,header=sh.getRange(`${col(start)}1:${col(end)}1`),body=sh.getRange(`${col(start)}2:${col(end)}${rows.length+1}`);
 header.copyFrom(sh.getRange('A1'),'all');header.values=[['Escalado','Efecto base','Aspecto escalable','Beneficio por PL extra','Fuente / pendiente']];
 body.values=rows;body.format.wrapText=true;body.format.verticalAlignment='top';body.format.font.size=10;
 sh.getRange(`${col(start)}1:${col(end)}${rows.length+1}`).format.columnWidth=36;
 sh.getRange(`${col(start+1)}1:${col(start+3)}${rows.length+1}`).format.columnWidth=48;
 header.format.rowHeight=32;body.format.rowHeight=90;
 updates.push({sheetName,start,rows});
}
const effects=wb.worksheets.getItem('1_Efectos').getRange('A2:O14').values.map(r=>{
 const [name]=r,formula=r[6],base=`${name}. Fórmula original: ${formula||'no indicada'}.`;
 if(name==='Acelerar')return ['Sí','2 turnos por PL de Efecto.','Duración del beneficio','Cada PL extra de Efecto añade 2 turnos.','Matriz G10: 2 Turnos / PL.'];
 if(name==='Respuestas')return ['Sí','1 uso por PL de Efecto.','Usos','Cada PL extra de Efecto añade 1 uso.','Matriz G13: 1 uso / PL.'];
 if(name==='Fuego'||name==='Force Decay')return ['Sí','1 PL de Efecto aporta una vez el Nivel de Voluntad de daño genérico.','Daño','Cada PL extra de Efecto añade una vez el Nivel de Voluntad al daño genérico.','Core §13.6.1 y §13.6.4; el daño depende del segmento Efecto.'];
 return ['Pendiente',base,'Pendiente','Falta especificar si admite PL extra y qué aporta cada uno.','No deducir una tasa solo de X/2X o del texto de un efecto fijo.'];
});
append('1_Efectos',16,effects);
append('2_Mediums',10,[
 ['No','Sobre ti mismo, 0 PL.','Ninguno','Sin mejora por PL extra.','Self es un objetivo fijo.'],
 ['No','Alcance de toque, 0 PL.','Ninguno','Sin mejora por PL extra.','Conserva la condición de Melee (Brawl) ante objetivo no voluntario.'],
 ['Sí','Un punto visible; alcance de 15u con 1 PL de Medium.','Distancia de lanzamiento','+5u de distancia por PL extra de Medium. Sigue siendo un punto visible.','Fórmula C4: 10 + 5×PL. PL se refiere al segmento Medium; aclaración Hassan 2026-11-04.'],
 ['Sí','Una criatura designada; alcance de 15u con 1 PL de Medium.','Distancia de lanzamiento','+5u de distancia por PL extra de Medium. Sigue siendo una criatura designada.','Fórmula C5: 10 + 5×PL; segmento Medium.'],
 ['Pendiente','Runa preparada; aplicación por contacto.','Pendiente','No se especifica qué mejoraría una inversión extra.','La preparación de la runa no implica escalabilidad.']
]);
const shapes=wb.worksheets.getItem('3_Shapes').getRange('A2:H11').values.map(r=>r[0]==='Proyectil'?['No','Un objetivo por 0 PL.','Ninguno','Sin mejora por PL extra; no añade objetivos ni área.','Matriz A2:C2.']:['Pendiente',`${r[0]}: ${r[2]}. Coste ${r[1]}.`,'Tamaño / geometría por definir','Falta especificar el beneficio de cada PL extra.','Tamaños originales conservados como referencia; no equivalen a una tasa. Ver ejemplo provisional debajo.']);
append('3_Shapes',9,shapes);
const shapeSheet=wb.worksheets.getItem('3_Shapes');shapeSheet.getRange('A12:H12').values=[['Cono — ejemplo provisional','1 PL','Cono de 5u','Motriz',null,null,null,null]];
shapeSheet.getRange('I12:M12').values=[['Sí','Cono de 5u en su inversión base.','Tamaño del cono','+3u por cada PL extra sobre el coste base.','Hassan 2026-11-04; geometría definitiva pendiente. Mínimo 1 PL tomado de B3.']];shapeSheet.getRange('I12:M12').format.wrapText=true;shapeSheet.getRange('I12:M12').format.verticalAlignment='top';shapeSheet.getRange('I12:M12').format.font.size=10;shapeSheet.getRange('A12:M12').format.rowHeight=90;
append('4_Modificadores',10,[
 ['Pendiente','Penetración Arcana; coste +1 PL.','Resistencia ignorada por definir','Falta cuantificar la penetración base y cuánto aumenta por PL extra.','No inventar una cantidad ignorada.'],
 ['No','El hechizo no produce componente audible.','Ninguno','Sin mejora por PL extra.','Core §13.6.1, Modificadores.'],
 ['Sí','Un salto a un objetivo adicional por 1 PL.','Saltos adicionales','Cada PL extra añade un salto.','Matriz D4: +1 PL / salto.'],
 ['Pendiente','Añade un estado; coste entre 1 y 2 PL.','Pendiente según el estado','Falta decidir qué estado, intensidad o duración cambia con PL extra.','Un intervalo de costes no define una tasa de escalado.']
]);
const durations=wb.worksheets.getItem('5_Duraciones').getRange('A2:H13').values.map(r=>{
 const scalable=String(r[2]).startsWith('Sí');return [scalable?'Sí':'No',`${r[1]}; ${r[3]}.`,scalable?'Tiempo':'Ninguno',scalable?`Cada PL extra añade ${r[1]}.`:'No admite prolongación por PL extra.','Matriz B:D. La duración elegida sigue vinculada al Efecto.'];
});append('5_Duraciones',9,durations);
wb.recalculate();
console.log((await wb.inspect({kind:'region',sheetId:'3_Shapes',range:'I12:M12',maxChars:1800})).ndjson);
const img=await wb.render({sheetName:'3_Shapes',range:'I10:M12',scale:1.3,format:'png'});await fs.writeFile(dir+'/after.png',new Uint8Array(await img.arrayBuffer()));
const output=await SpreadsheetFile.exportXlsx(wb);await output.save(dir+'/Matriz_Componentes_Spellcasting_revisada.xlsx');
console.log('Revisión exportada');
