import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {openDatabase,makeServer,catalogue} from './server.mjs';

test('Chrome: Oscuridad, opciones, Dotes, reserva y recarga', {timeout:60000},async t=>{
 const db=openDatabase(':memory:'),server=makeServer(db),handler=server.listeners('request')[0];
 const chrome=spawn(process.env.CHROME_PATH??'C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--no-sandbox','--disable-crash-reporter','--no-first-run','--no-default-browser-check','--disable-gpu','--remote-debugging-pipe','--user-data-dir='+mkdtempSync(join(tmpdir(),'gideon-class-guide-')),'about:blank'],{windowsHide:true,stdio:['ignore','ignore','pipe','pipe','pipe']});
 const pending=new Map();let nextId=0,buffer='',onEvent=()=>{};
 t.after(()=>{chrome.kill();db.close();});
 const errors=[];
 chrome.stdio[4].on('data',chunk=>{
  buffer+=String(chunk);let end;
  while((end=buffer.indexOf('\0'))>=0){const data=JSON.parse(buffer.slice(0,end));buffer=buffer.slice(end+1);
   if(data.id){const w=pending.get(data.id);if(w){pending.delete(data.id);clearTimeout(w.timer);data.error?w.bad(Error(data.error.message)):w.ok(data.result);}}
   else {if(data.method==='Runtime.exceptionThrown')errors.push(data.params.exceptionDetails.exception?.description??data.params.exceptionDetails.text);onEvent(data);}
  }
 });
 const call=(method,params={},sessionId)=>new Promise((ok,bad)=>{const id=++nextId,timer=setTimeout(()=>bad(Error('CDP: '+method)),10000);pending.set(id,{ok,bad,timer});chrome.stdio[3].write(JSON.stringify({id,method,params,...(sessionId?{sessionId}:{})})+'\0');});
 const {targetId}=await call('Target.createTarget',{url:'about:blank'}),{sessionId}=await call('Target.attachToTarget',{targetId,flatten:true});
 onEvent=data=>{if(data.method!=='Fetch.requestPaused')return;
  (async()=>{
   const request=data.params.request,url=new URL(request.url);let status=200,headers={},body;
   await handler({url:url.pathname+url.search,method:request.method,headers:Object.fromEntries(Object.entries({...request.headers,Host:url.host}).map(([k,v])=>[k.toLowerCase(),v])),socket:{remoteAddress:'browser-test'},async *[Symbol.asyncIterator](){if(request.postData)yield request.postData;}},{writeHead(code,h){status=code;headers=h;},end(value){body=value;}});
   await call('Fetch.fulfillRequest',{requestId:data.params.requestId,responseCode:status,responseHeaders:Object.entries(headers).map(([name,value])=>({name,value:String(value)})),body:Buffer.from(body??'').toString('base64')},data.sessionId);
  })().catch(error=>errors.push(error.message));
 };
 await call('Fetch.enable',{patterns:[{urlPattern:'*'}]},sessionId);
 const evaluate=async expression=>{const r=await call('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true},sessionId);if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description??r.exceptionDetails.text);return r.result.value;};
 const wait=expression=>evaluate(`(async()=>{for(let i=0;i<200;i++){if(${expression})return true;await new Promise(r=>setTimeout(r,25));}throw Error(${JSON.stringify('No se cumplió: '+expression)}+'; '+document.querySelector('#error')?.textContent);})()`);
 const click=selector=>evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);
 const select=(selector,value)=>evaluate(`(()=>{const el=document.querySelector(${JSON.stringify(selector)});el.value=${JSON.stringify(String(value))};el.dispatchEvent(new Event('change',{bubbles:true}));})()`);
 const content=selector=>evaluate(`document.querySelector(${JSON.stringify(selector)}).textContent`);
 await call('Runtime.enable',{},sessionId);await call('Page.enable',{},sessionId);
 await call('Page.navigate',{url:'http://gideon.test/'},sessionId);await wait("document.querySelector('#connection')?.textContent.includes('conectado')");
 const c=catalogue(db),shadow=c.clases.find(p=>p.nombre==='Senda de la Oscuridad'),q=c.preguntas_senda.find(q=>q.clase_id===shadow.id);
 const choose='[name=respuesta_senda_'+q.id+']';
 await click('#nav-create');await evaluate("document.querySelector('[name=nombre]').value='Sombra visual'");await select('[name=linaje_id]',c.linajes.find(l=>l.codigo==='hijos_del_sol').id);await click('#next');await select('[name=clase_id]',shadow.id);
 assert.equal(await evaluate("document.querySelectorAll('[data-path-option]').length"),3);
 assert.equal(await evaluate("document.querySelectorAll('.path-summary > p.hint').length"),0);
 assert(!(await content('#wizard-body')).includes('Los requisitos del Dote Marcial se comprueban'));
 assert(!(await content('.class-gameplay')).includes('Poder Tétrico'));
 await select(choose,q.opciones.find(o=>o.nombre.endsWith('Hechicería de las sombras')).id);
 assert.deepEqual(await evaluate("[...document.querySelectorAll('[data-path-options] > li > ul > li')].map(n=>n.textContent)"),['Dote: Lanzador de Conjuros','Dote: Shadow Fueled Spells','Una Epifanía a elección.']);

 assert.equal(await evaluate("document.querySelectorAll('[data-technical]').length"),0);assert.equal(await evaluate("!!document.querySelector('[name=rasgo_epifania]')"),true);assert.equal(await evaluate("!!document.querySelector('[name=rasgo_herramienta]')"),false);assert.match(await content('.path-summary'),/Lanzador de Conjuros/);
 await wait("document.querySelector('[data-rule-ref=regla-spellweave-acumulacion-de-ne]')");
 await click('[data-rule-ref=regla-spellweave-acumulacion-de-ne]');
 assert.match(await content('#reference-preview'),/Los NE obtenidos se acumulan/);
 await click('[data-rule-ref=regla-calculo-de-pl-total-y-coste-de-mana]');
 assert.match(await content('#reference-preview'),/lanzamiento exitoso/);
 await evaluate("document.body.click()");
 await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true},sessionId);
 for(const ep of c.epifanias.filter(e=>e.catalogo_inicial)){
  await select('[name=rasgo_epifania]','pendiente:'+ep.nombre);
  const preview=await content('[data-trait-choice=epifania] [data-choice-description]');
  assert(preview.includes(ep.nombre));assert(preview.includes('Sin gasto de XP'));
  for(const effect of ep.efectos){assert(preview.includes(effect.nombre));assert(preview.includes(effect.pl_minimo+' PL'));}
  assert.equal(await evaluate("document.documentElement.scrollWidth<=innerWidth"),true);
 }
 await select('[name=rasgo_epifania]','');
 await select(choose,q.opciones.find(o=>o.nombre.endsWith('Acupuntura')).id);assert.equal(await evaluate("document.querySelectorAll('[data-technical]').length"),4);assert.match(await content('.path-summary'),/Acupuntura Sombría/);
 assert.deepEqual(await evaluate("[...document.querySelectorAll('[data-path-options] > li > ul > li')].map(n=>n.textContent)"),['Dote: Acupuntura Sombría','Rasgo de Origen: Conocimiento Técnico']);
 await select(choose,q.opciones.find(o=>o.nombre.endsWith('Arma imbuida')).id);assert.equal(await evaluate("!!document.querySelector('[name=rasgo_epifania]')"),false);
 assert.equal(await evaluate("[...document.querySelectorAll('.path-summary summary')].some(el=>el.textContent.includes('Conocimiento Técnico'))"),false);
 assert.equal(await evaluate("document.querySelectorAll('[data-technical-choices]').length"),1);
 assert.equal(await evaluate("document.querySelectorAll('[data-technical]').length"),4);
 await evaluate("document.querySelectorAll('[data-technical]').forEach(e=>{e.value=25;e.dispatchEvent(new Event('input',{bubbles:true}));})");
 await click('#next');await click('#fill-attributes');await click('#next');await select('[name=dedicacion_id]',c.dedicaciones.find(d=>d.nombre==='Soldado').id);await select('[name=nacimiento_id]',c.nacimientos[0].id);await click('#next');
 const skills=c.skills.filter(s=>s.tipo==='Habilidad'&&s.combate);for(let i=0;i<4;i++)await select('[data-combat-slot="'+[20,15,10,5][i]+'"]',skills[i].id);
 await evaluate("[...document.querySelectorAll('[data-normal]')].slice(0,3).forEach((e,i)=>{e.value=Number(e.min)+[20,20,10][i];e.dispatchEvent(new Event('input',{bubbles:true}));})");await click('#next');await click('#next');
 await wait("document.querySelector('#character-content h1')?.textContent==='Sombra visual'");assert.match(await content('[data-path-traits]'),/Feed by Darkness/);
 const initial=await content('[data-shadow]');await evaluate("document.querySelector('[data-shadow-register] input').value=0;document.querySelector('[data-shadow-register]').requestSubmit()");await wait("document.querySelector('[data-shadow]')?.textContent.includes('Poder Tétrico: 0 /')");
 await evaluate("document.querySelector('[data-shadow-turn]').requestSubmit()");await wait("document.querySelector('[data-shadow]')?.textContent.includes('Turno 1')");assert.match(await content('[data-shadow]'),/Poder Tétrico: 0/);
 await select('[data-shadow-turn] [name=sombra]','Total');await evaluate("document.querySelector('[data-shadow-turn] [name=oculto]').checked=true;document.querySelector('[data-shadow-turn]').requestSubmit()");await wait("document.querySelector('[data-shadow]')?.textContent.includes('Turno 2')");assert.match(await content('[data-shadow]'),/Poder Tétrico: 3/);
 await call('Page.reload',{},sessionId);await wait("document.querySelector('[data-shadow]')?.textContent.includes('Turno 2')");assert.match(await content('[data-shadow]'),/Poder Tétrico: 3/);assert.deepEqual(errors,[]);
});
