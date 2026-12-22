import fs from 'node:fs/promises';
import path from 'node:path';
import { Workbook, SpreadsheetFile, FileBlob } from '@oai/artifact-tool';

const root = 'C:/Users/Hassan/Documents/Claude/Projects/Gideon/Gideon';
const out = path.join(root, 'outputs/01a17dd3-346a-7b33-83eb-672de6cded28');
if(process.argv.includes('--review')) {
  const original=await SpreadsheetFile.importXlsx(await FileBlob.load(path.join(out,'Gideon_Catalogo_Etiquetas_Consolidado.xlsx')));
  console.log((await original.inspect({kind:'sheet,table',maxChars:1400,tableMaxRows:2,tableMaxCols:3})).ndjson);
  const before=await original.render({sheetName:'Etiquetas',range:'B17:I24',scale:1,format:'png'});
  await fs.writeFile(path.join(out,'revision_sendas_general.png'),new Uint8Array(await before.arrayBuffer()));
  process.exit(0);
}
const files = {
  seed: 'GideonCompanion/sql/init_and_serve.py',
  vocab: '00_Proyecto/Vocabulario_Oficial.md',
  actions: '10_Reglas/Acciones_Genericas.md',
  classes: '20_Contenido/Core_12_Sendas_Mecanicas.md',
  feats: '20_Contenido/Core_15_Talentos_y_Dotes.md',
  valor: '20_Contenido/Senda_Valor/Valor_01_Habilidades_Insignia.md',
  arcan: '20_Contenido/Senda_Arcanista/Arcanista_02_Dotes_de_Senda.md',
  berserk: '20_Contenido/Senda_Berserker/Berserker_02_Dotes_de_Senda.md',
  shadow: '20_Contenido/Senda_Sombra/Sombra_01bis_Mecanica_de_Olvido.md',
  hiero: '20_Contenido/Senda_Hierofante/Hierofante_01_Habilidades_Insignia.md',
  cosmos: '40_Mundo/Core_01_Cosmologia_y_Mitologia.md',
  race: '40_Mundo/Core_03_Razas_y_Subrazas_Jugables.md',
  guide: '90_Control/Canva_Guia_Rapida_1e.md',
  weapons: '20_Contenido/Core_14_Equipamiento.md',
  states: '10_Reglas/Core_18_Estados_Alterados.md',
};
const content = {};
for (const [k,p] of Object.entries(files)) content[k] = await fs.readFile(path.join(root,p),'utf8');
function source(key, needle) {
  const lines=content[key].split(/\r?\n/);
  const i=lines.findIndex(x=>x.includes(needle));
  if(i<0) throw Error(`Missing source: ${key}: ${needle}`);
  return `${files[key]}:${i+1}`;
}
const rows=[];
function add(name,family,scope,rule,status,pending,key,needle){
  rows.push([`ET-${String(rows.length+1).padStart(3,'0')}`,name,family,scope,rule,status,pending,'',source(key,needle)]);
}
add('Movimiento','Acciones','Acciones de desplazamiento','Agrupa Moverse, Saltar, Trepar, Montar, Tirarse al piso, Levantarse y Arrastrarse.','Regla documentada','', 'actions','## Acciones con rasgo');
add('Ataque','Acciones','Acciones ofensivas','Acción ofensiva directa contra un objetivo o casilla.','Listado en Companion','No hay desarrollo general independiente de la etiqueta.','seed','("Ataque",');
const seedFamilies=[
 ['Mental','Mente, percepción o cognición. Asociación: Ivganny.'],
 ['Emocional','Manifestación tangible del alma y emociones. Asociación: Naial.'],
 ['Temporal','Altera el tiempo y genera riesgo de Paradoja. Asociación: Cronibor.'],
 ['Necrótico','Manipula el Hilo y el Peso del decaimiento. Asociación: Yrgrammar.'],
 ['Termodinámico','Manipula energía, calor, frío o electricidad. Asociación: Ignamor.'],
 ['Físico','Altera leyes materiales o gravitacionales. Asociación: Gelmir.'],
];
for(const [name,rule] of seedFamilies) add(name,'Naturaleza de efecto','Efectos; lista del Companion',rule,'Listado en Companion','Su presencia en la lista no establece por sí sola inmunidades o resistencias.','seed',`("${name}",`);
add('Marcial','Dotes','Combos y dotes marciales','Clasifica los Combos y los dotes antes agrupados como Estilos de Combate. Se eliminó esa categoría rígida.','Regla documentada','','feats','**Dotes Marciales');
add('Reacción','Acciones','Acciones fuera del turno','La lista del Companion indica ejecución fuera de turno consumiendo Reacción y requiere ≥1 PA sin gastar.','Listado en Companion','La economía general de Reacciones y sus excepciones se consulta en §11.7–11.9.','seed','("Reacción",');
add('Clase [Senda]','Progresión','Dotes, epifanías, armas e ítems con XP','Si pertenecés a la Senda, la XP invertida en sus elementos etiquetados alimenta su Pool y desbloqueos. Grado = piso(XP de Senda / 5).','Regla documentada','No concede por sí sola exclusividad de adquisición.','classes','**Pool de Senda,');
add('Valor / Clase [Valor]','Senda','Dotes, acciones y elementos de Valor','Clase [Valor] alimenta la Pool correspondiente. Espíritu Incansable reconoce acciones con etiqueta Valor.','Regla documentada','Falta formalizar si Valor y Clase [Valor] son una sola etiqueta o usos relacionados.','valor','tag **"Valor"');
add('Arcanista / Clase [Arcanista]','Senda','Dotes, epifanías y armas del Arcanista','La XP de los elementos con Clase [Arcanista] alimenta la Pool al pertenecer a esa Senda. También aparece Tag de Senda: Arcanista.','Regla documentada','Conviven nombre de Senda y forma parametrizada Clase [Senda].','arcan','Rasgo «Clase»');
add('Berserker / Clase [Berserker]','Senda','Dotes, epifanías y armas del Berserker','La XP de los elementos con Clase [Berserker] alimenta la Pool al pertenecer a esa Senda.','Regla documentada','','berserk','Rasgo «Clase»');
add('Silente','Senda','Catálogo de dotes de la guía 1e','Figura como Tag/Tipo de Couch Sigiloso en la guía rápida.','Mención en guía','Revisar nomenclatura Silente / Sombra y relación con Clase [Senda].','guide','**Dotes** (Tag/Tipo)');
add('Hierofante','Senda','Catálogo de dotes de la guía 1e','Figura como Tag/Tipo de Adepto Fiel en la guía rápida.','Mención en guía','La mención histórica no reemplaza los requisitos actuales del dote.','guide','**Dotes** (Tag/Tipo)');
add('General','Clasificación histórica','Catálogo de dotes de la guía 1e','Figura como Tag/Tipo de Antropólogo.','Mención en guía','No hay definición general de esta etiqueta.','guide','**Dotes** (Tag/Tipo)');
add('Tétrica','Disciplina','Habilidades, técnicas y tiradas','Permite utilizar el Stat de Olvido (00–99) en sustitución del atributo o habilidad ordinaria.','Regla documentada','','shadow','**Efecto del Tag');
add('Bienaventurado','Afinidad planar','Criaturas, poderes, ataques, objetos y efectos','Nombre provisional de la etiqueta vinculada al Bien Mayor. Unifica Bien Mayor y Celestial cuando se usaban como etiquetas.','Nombre provisional','Precisar anulación entre portadores y conservación o pérdida de etiqueta al caer en desgracia.','hiero','**Alcance de la etiqueta');
add('Bien Mayor','Alias de etiqueta','Referencias anteriores de clasificación','Se lee Bienaventurado cuando se usa como etiqueta. El término narrativo Bien Mayor conserva su significado.','Alias unificado','','vocab','**Bienaventurado** — nombre');
add('Celestial','Alias de etiqueta','Referencias anteriores de clasificación','Se lee Bienaventurado cuando se usa como etiqueta. Los usos narrativos de Celestial conservan su significado.','Alias unificado','','vocab','**Bienaventurado** — nombre');
add('Daemonis','Afinidad planar','Criaturas, habilidades, objetos, ataques y hechizos','Interviene en ¡Fe, Protégeme! y en la tirada de Templanza ante actos Ruin de criaturas Daemonis.','Regla documentada','No confundir la etiqueta con una concesión automática de todas las capacidades de una criatura.','hiero','**Emisarios del Bien Supremo (Etiqueta');
add('Ruin','Actos','Actos de criaturas Daemonis','Al combatir una criatura Daemonis, se exige VOL (Templanza) cada vez que ejecuta un acto con esta etiqueta.','Regla documentada','','cosmos','etiqueta **"Ruin"**');
add('Dríade','Pertenencia','Criaturas y linajes','Los Hijos del Bosque cuentan mecánicamente como Dríades y portan esta etiqueta, aunque se describan como Abdríades adaptados.','Regla documentada','','race','etiqueta **Dríade**');

const props=[];
const clean=s=>s.replace(/\*\*/g,'').replace(/\*([^*]+)\*/g,'$1').trim();
for (const line of content.weapons.split(/\r?\n/).slice(31,49)) {
  const m=line.match(/^- \*\*(.*?)\*\* — (.*)$/);
  if(!m) continue;
  props.push([`PR-${String(props.length+1).padStart(3,'0')}`,m[1],'Propiedad de arma','Armas',clean(m[2]).replace(/`\[ESQUELETO: definir el estado Arrebatado\]`/,''),'Regla documentada',m[1]==='Ágil'?'La nota antigua sobre Arrebatado está resuelta en §18.':'','',source('weapons',line)]);
}
props.push(['PR-019','Torpe (X)','Criatura o ataque','Criaturas y ataques','Limita a X el NE necesario para superar la defensa, aunque el NE real del ataque sea mayor. Si impacta conserva el NE real.','Regla documentada','Está desarrollado entre Estados Alterados, pero puede ser rasgo de criatura o ataque.','',source('states','**Torpe (X).**')]);
props.push(['PR-020','Ligera','Propiedad mencionada','Armas de la guía rápida','Figura en las armas de los pregenerados, por ejemplo daga y cimitarra.','Mención sin definición','No se encontró definición propia de arma Ligera en §14.4. La categoría de armadura ligera es distinta.','',source('guide','**4. Silente')]);
props.push(['PR-021','Dual','Referencia histórica','Versión anterior de Golpe Dual','La versión antigua exigía dos armas con Dual; fue reemplazada por DWE y DW 85%.','Histórica','No tratar como requisito vigente de Golpe Dual ni como propiedad definida.','',source('feats','Reemplaza íntegramente la versión anterior basada en la propiedad Dual')]);
props.push(['PR-022','Obliteración','Propiedad mencionada','Armas; Apuntar a la Cabeza','Se menciona como excepción frente a inmunidad a críticos en Apuntar a la Cabeza.','Mención sin definición','Efecto propio pendiente.','',source('feats','**Apuntar a la Cabeza.**')]);
if(props.length!==22) throw Error(`Expected 22 properties, got ${props.length}`);

// Consolidación autorizada: los alias se conservan en la entrada vigente.
const aliasesToRemove=new Set(['Bien Mayor','Celestial','Clase [Senda]']);
for(let i=rows.length-1;i>=0;i--) if(aliasesToRemove.has(rows[i][1])) rows.splice(i,1);
const blessed=rows.find(r=>r[1]==='Bienaventurado');
blessed[6]='Alias absorbidos: Bien Mayor y Celestial (solo como etiquetas). Pendiente: anulación entre portadores y pérdida de etiqueta al caer en desgracia.';
for(const [oldName,current] of [['Valor / Clase [Valor]','Valor'],['Arcanista / Clase [Arcanista]','Arcanista'],['Berserker / Clase [Berserker]','Berserker'],['Silente','Sombra'],['Hierofante','Hierofante']]) {
  const row=rows.find(r=>r[1]===oldName);
  row[1]=current;
  row[2]='Senda';
  row[4]=`Etiqueta de Senda ${current}. Si el personaje pertenece a esa Senda, la XP invertida en sus dotes, epifanías o armas etiquetados alimenta su Pool y desbloqueos. Grado = piso(XP de Senda / 5).`+(current==='Valor'?' Espíritu Incansable reconoce acciones con etiqueta Valor.':'');
  row[5]='Regla documentada';
  row[6]=`Nombre directo ratificado el 03/11/2026. Alias absorbidos: Clase [${current}]${oldName==='Silente'?', Silente, Sombras':''}. Los requisitos de cada dote se mantienen.`;
  row[8]=source('vocab','**Etiquetas de Senda:')+'; '+source('classes','**Pool de Senda,');
}
const general=rows.find(r=>r[1]==='General');
general[2]='Acceso a dotes';
general[3]='Dotes';
general[4]='Cualquier personaje puede comprar un dote General en cualquier momento si cumple los requisitos de obtención y paga su coste en XP.';
general[5]='Regla documentada';
general[6]='Etiqueta propia ratificada el 03/11/2026. No equivale a la ausencia de etiqueta de Senda.';
general[8]=source('feats','**Etiqueta `General`.');
const obsoleteDual=props.findIndex(r=>r[1]==='Dual');
props.splice(obsoleteDual,1);
const guard=props.find(r=>r[1]==='Guardia');
guard[6]='Absorbe Sparring cuando el término antiguo designaba la propiedad del arma. Como maniobra, Sparring se lee Deflectar.';
guard[8]+='; '+source('vocab','**Deflectar** (reacción básica)');

const wb=await SpreadsheetFile.importXlsx(await FileBlob.load(path.join(out,'Gideon_Catalogo_Etiquetas_Consolidado.xlsx')));
function makeSheet(name,title,note,records,tableName){
  const sh=wb.worksheets.getItem(name); sh.showGridLines=false;
  for(const t of [...sh.tables.items]) t.delete();
  sh.getUsedRange().clear({applyTo:'all'});
  const last=records.length+6;
  sh.getRange(`A1:I${last}`).format.font={name:'Arial',size:10,color:'#243447'};
  sh.getRange(`A1:I${last}`).format.verticalAlignment='top';
  sh.getRange('A2').values=[[title]]; sh.getRange('A2').format.font={name:'Arial',size:15,bold:true,color:'#243447'};
  sh.getRange('A3').values=[['Referencia al 03/11/2026. Fuentes locales verificadas por archivo y línea.']];
  sh.getRange('A4').values=[[note]];
  sh.getRange('A3:A4').format.font={name:'Arial',size:10,color:'#526578',italic:true};
  const headers=['ID','Etiqueta / nombre','Familia','Se aplica a','Regla o descripción','Estado','Pendiente / aclaración','','Fuente local'];
  sh.getRange('A6:I6').values=[headers];
  sh.getRange(`A7:I${last}`).values=records;
  const table=sh.tables.add(`A6:G${last}`,true,tableName); table.showFilterButton=true; table.style='TableStyleMedium2';
  const widths=[9,29,23,34,76,25,64,3,78];
  for(let i=0;i<widths.length;i++) sh.getRange(`${String.fromCharCode(65+i)}1:${String.fromCharCode(65+i)}${last}`).format.columnWidth=widths[i];
  sh.getRange(`A7:G${last}`).format.wrapText=true;
  sh.getRange(`A7:G${last}`).format.rowHeight=67;
  for(let i=0;i<records.length;i++){
    if(i%2===1) sh.getRange(`A${i+7}:G${i+7}`).format.fill='#F1F4F8';
    const chars=Math.max(records[i][4].length/70,records[i][6].length/58,records[i][3].length/30);
    sh.getRange(`A${i+7}:G${i+7}`).format.rowHeight=Math.max(36,Math.ceil(chars)*14+10);
  }
  sh.getRange('A6:G6').format={fill:'#283D57',font:{name:'Arial',size:10,bold:true,color:'#FFFFFF'},horizontalAlignment:'center',verticalAlignment:'center',rowHeight:30};
  sh.getRange(`I7:I${last}`).format.font={name:'Arial',size:10,color:'#526578'};
  sh.getRange(`I7:I${last}`).format.wrapText=true;
  sh.getRange('I6').format.font={name:'Arial',size:10,bold:true,color:'#526578'};
  sh.freezePanes.freezeRows(6); sh.freezePanes.freezeColumns(2);
  sh.getRange(`F7:F${last}`).dataValidation={rule:{type:'list',values:['Regla documentada','Listado en Companion','Mención en guía','Nombre provisional','Alias unificado','Mención sin definición','Histórica']}};
  sh.getRange(`F7:F${last}`).conditionalFormats.add('containsText',{text:'provisional',format:{fill:'#FFF0C2',font:{color:'#805200'}}});
  sh.getRange(`F7:F${last}`).conditionalFormats.add('containsText',{text:'sin definición',format:{fill:'#FFF0C2',font:{color:'#805200'}}});
  return sh;
}
makeSheet('Etiquetas','Gideon — Catálogo de etiquetas','Los alias se reúnen bajo la etiqueta vigente. Bienaventurado conserva su nombre provisional.',rows,'EtiquetasGideon');
makeSheet('Propiedades','Gideon — Propiedades y menciones relacionadas','Dual retirado: era un requisito de una versión reemplazada. Sparring se consulta bajo Guardia.',props,'PropiedadesGideon');
wb.recalculate();
console.log((await wb.inspect({kind:'table',range:'Etiquetas!A23:G27',include:'values,formulas',tableMaxRows:5,tableMaxCols:7,maxChars:1800})).ndjson);
console.log((await wb.inspect({kind:'match',searchTerm:'#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A|#NUM!|#NULL!|#SPILL!|#CALC!',options:{useRegex:true,maxResults:20},summary:'Formula error scan',maxChars:800})).ndjson);
for(const name of ['Etiquetas','Propiedades']){
  const preview=await wb.render({sheetName:name,range:'A1:G12',scale:1.3,format:'png'});
  await fs.writeFile(path.join(out,`${name}.png`),new Uint8Array(await preview.arrayBuffer()));
}
const detail=await wb.render({sheetName:'Etiquetas',range:'B24:I30',scale:1.1,format:'png'});
await fs.writeFile(path.join(out,'Etiquetas_detalle.png'),new Uint8Array(await detail.arrayBuffer()));
const book=await SpreadsheetFile.exportXlsx(wb);
await book.save(path.join(out,'Gideon_Catalogo_Etiquetas_Consolidado.xlsx'));
await fs.writeFile(path.join(out,'catalog_data.json'),JSON.stringify({rows,props},null,2));
console.log(JSON.stringify({etiquetas:rows.length,propiedades:props.length,path:path.join(out,'Gideon_Catalogo_Etiquetas_Consolidado.xlsx')}));
