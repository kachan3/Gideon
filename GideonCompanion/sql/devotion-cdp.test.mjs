import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {openDatabase,makeServer,catalogue,transaction,createCharacter} from './server.mjs';
import {FIXED_VALUES,ATTRIBUTE_ORDER} from '../js/creation-rules.js';

test('Chrome: consulta por Dogma, tarjetas accesibles y ficha devocional en escritorio y móvil',{timeout:60000},async t=>{
 const db=openDatabase(':memory:'),handler=makeServer(db).listeners('request')[0],c=catalogue(db);
 const path=c.clases.find(p=>p.nombre==='Senda del Hierofante'),q=c.preguntas_senda.find(q=>q.clase_id===path.id);
 const attrs=c.skills.filter(s=>s.tipo==='Atributo').sort((a,b)=>ATTRIBUTE_ORDER.indexOf(a.nombre)-ATTRIBUTE_ORDER.indexOf(b.nombre));
 const draft={nombre:'Hierofante visual',clase_id:path.id,linaje_id:c.linajes.find(l=>l.codigo==='hijos_del_sol').id,dedicacion_id:c.dedicaciones[0].id,nacimiento_id:c.nacimientos[0].id,atributos:Object.fromEntries(attrs.map((a,i)=>[a.id,FIXED_VALUES[i]])),pools:{},elecciones_senda:{[q.id]:q.opciones[0].id}};
 c.skills.filter(s=>s.tipo==='Habilidad'&&s.combate).slice(0,4).forEach((s,i)=>draft.pools[s.id]=[20,15,10,5][i]);
 c.skills.filter(s=>s.tipo==='Habilidad'&&!s.combate).slice(0,3).forEach((s,i)=>draft.pools[s.id]=[20,20,10][i]);
 const character=transaction(db,()=>createCharacter(db,draft));
 db.prepare('UPDATE personajes SET equipo_inicial_completo=1 WHERE id=?').run(character.id);
 const chrome=spawn(process.env.CHROME_PATH??'C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--no-sandbox','--disable-crash-reporter','--no-first-run','--no-default-browser-check','--disable-gpu','--remote-debugging-pipe','--user-data-dir='+mkdtempSync(join(tmpdir(),'gideon-devotion-')),'about:blank'],{windowsHide:true,stdio:['ignore','ignore','pipe','pipe','pipe']});
 const pending=new Map(),errors=[];let nextId=0,buffer='',onEvent=()=>{};
 t.after(()=>{chrome.kill();db.close();});
 chrome.stdio[4].on('data',chunk=>{
  buffer+=String(chunk);let end;
  while((end=buffer.indexOf('\0'))>=0){const data=JSON.parse(buffer.slice(0,end));buffer=buffer.slice(end+1);
   if(data.id){const w=pending.get(data.id);if(w){pending.delete(data.id);clearTimeout(w.timer);data.error?w.bad(Error(data.error.message)):w.ok(data.result);}}
   else{if(data.method==='Runtime.exceptionThrown')errors.push(data.params.exceptionDetails.exception?.description??data.params.exceptionDetails.text);onEvent(data);}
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
 const wait=expression=>evaluate(`(async()=>{for(let i=0;i<200;i++){if(${expression})return;await new Promise(r=>setTimeout(r,25));}throw Error(${JSON.stringify(expression)});})()`);
 const select=(selector,value)=>evaluate(`(()=>{const el=document.querySelector(${JSON.stringify(selector)});el.value=${JSON.stringify(String(value))};el.dispatchEvent(new Event('change',{bubbles:true}));})()`);
 await call('Runtime.enable',{},sessionId);await call('Page.enable',{},sessionId);
 await call('Page.navigate',{url:'http://gideon.test/'},sessionId);await wait("document.querySelector('#connection')?.textContent.includes('conectado')");
 await evaluate("document.querySelector('#nav-create').click();document.querySelector('[name=nombre]').value='Vista previa'");
 await select('[name=linaje_id]',draft.linaje_id);await evaluate("document.querySelector('#next').click()");await select('[name=clase_id]',path.id);
 for(const option of q.opciones){
  await select('[name=respuesta_senda_'+q.id+']',option.id);
  assert.equal(await evaluate("document.querySelectorAll('[data-path-choice-description] > .devotion-groups .devotion-card').length"),4);
  assert.equal(await evaluate("document.querySelectorAll('[data-path-choice-description] .devotion-groups').length>=1"),true);
  await evaluate("document.querySelectorAll('[data-path-choice-description] details').forEach(e=>e.open=true)");
  for(const width of [1365,390]){
   await call('Emulation.setDeviceMetricsOverride',{width,height:950,deviceScaleFactor:1,mobile:false},sessionId);
   assert(await evaluate('document.documentElement.scrollWidth<=innerWidth'),option.nombre+' '+width);
  }
 }
 await evaluate("document.querySelector('#next').click();document.querySelector('#previous').click()");
 assert.equal(await evaluate(`document.querySelector('[name=respuesta_senda_${q.id}]').value`),String(q.opciones[2].id));
 await evaluate("document.querySelector('#nav-sheet').disabled=true;document.querySelector('#logout').click()");
 await evaluate(`document.querySelector('#access-token').value=${JSON.stringify(character.token_acceso)};document.querySelector('#access-form').requestSubmit()`);
 await wait("document.querySelector('[data-devotion-sheet] .devotion-card')");
 assert.equal(await evaluate("document.querySelectorAll('[data-devotion-sheet] .devotion-card').length"),4);
 assert.equal(await evaluate("document.querySelector('[data-devotion-sheet]').textContent.includes('Mano del Juez')"),false);
 await evaluate("document.querySelectorAll('[data-devotion-sheet] details').forEach(e=>e.open=true)");
 assert(await evaluate('document.documentElement.scrollWidth<=innerWidth'));
 await evaluate("document.querySelector('[data-devotion-sheet] .devotion-card').open=false;document.querySelector('[data-devotion-sheet] .devotion-card > summary').focus()");
 await call('Page.bringToFront',{},sessionId);
 assert.equal(await evaluate("document.activeElement.tagName"),'SUMMARY');
 await call('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13},sessionId);
 await call('Input.dispatchKeyEvent',{type:'char',text:'\r',key:'Enter',code:'Enter',windowsVirtualKeyCode:13},sessionId);
 await call('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13},sessionId);
 assert(await evaluate("document.querySelector('[data-devotion-sheet] .devotion-card').open"));
 await call('Page.reload',{},sessionId);await wait("document.querySelector('[data-devotion-sheet] .devotion-card')");
 assert.equal(await evaluate("document.querySelectorAll('[data-devotion-sheet] .devotion-card').length"),4);
 if(process.env.GIDEON_CONTENT_SCREENSHOT){
  await call('Emulation.setDeviceMetricsOverride',{width:1365,height:1000,deviceScaleFactor:1,mobile:false},sessionId);
  await evaluate("document.querySelectorAll('[data-devotion-sheet] .devotion-card').forEach(e=>e.open=true);document.querySelector('[data-devotion-sheet]').scrollIntoView()");
  const screenshot=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false},sessionId);
  writeFileSync(process.env.GIDEON_CONTENT_SCREENSHOT,Buffer.from(screenshot.data,'base64'));
 }
 assert.deepEqual(errors,[]);
});
