import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {openDatabase,makeServer,catalogue,transaction,createCharacter} from './server.mjs';
import {FIXED_VALUES,ATTRIBUTE_ORDER} from '../js/creation-rules.js';

import {issueCharacterToken} from './access.mjs';

test('Chrome: Contenido comparte formato en ficha y magia y conserva el uso de Trucos',{timeout:60000},async t=>{
 const db=openDatabase(':memory:'),handler=makeServer(db).listeners('request')[0];
 const ep=db.prepare('SELECT epifania_id FROM progresion WHERE personaje_id=1 AND epifania_id IS NOT NULL LIMIT 1').get().epifania_id;
 db.prepare('UPDATE efectos SET efecto_base=? WHERE id IN (SELECT efecto_id FROM epifanias_efectos WHERE epifania_id=?)').run('Efecto modificado en SQL para Chrome',ep);
 const trick=Number(db.prepare("INSERT INTO trucos(nombre,escuela,recurso,coste_recurso,descripcion) VALUES('Truco de SQL para Chrome','Ignamor','Stamina',1,'Efecto del truco desde SQL')").run().lastInsertRowid);
 const mystic=Number(db.prepare("INSERT INTO misticas(nombre,escuela,descripcion) VALUES('Mística de SQL para Chrome','Ignamor','Efecto de la mística desde SQL')").run().lastInsertRowid);
 db.prepare('INSERT INTO epifanias_trucos VALUES(?,?)').run(ep,trick);db.prepare('INSERT INTO epifanias_misticas VALUES(?,?)').run(ep,mystic);
 db.prepare('UPDATE personajes SET equipo_inicial_completo=1 WHERE id=1').run();
 const premonition=db.prepare("SELECT id FROM rasgos WHERE nombre='Premonición'").get().id;
 const origin=db.prepare("SELECT id FROM rasgos WHERE nombre='Origen' AND tipo='Etiqueta'").get().id;
 db.prepare('INSERT INTO rasgos_tags VALUES(?,?)').run(premonition,origin);
 const token=issueCharacterToken(db,1,{replace:true});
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
 await evaluate(`document.querySelector('#access-token').value=${JSON.stringify(token)};document.querySelector('#access-form').requestSubmit()`);
 await wait("document.querySelector('#character-content .content-card')");
 assert(await evaluate("document.querySelectorAll('[data-content-type=Habilidad]').length>0"));
 assert(await evaluate("document.querySelectorAll('[data-content-type=Rasgo]').length>0"));
 assert(await evaluate("document.querySelectorAll('[data-content-type=Dote]').length>0"));
 await evaluate("document.querySelector('#nav-spells').click()");
 await wait("document.querySelector('[data-trick-card]')");
 assert((await evaluate("document.querySelector('#spellcasting-view').textContent")).includes('Efecto modificado en SQL para Chrome'));
 assert((await evaluate("document.querySelector('#spellcasting-view').textContent")).includes('Mística de SQL para Chrome'));
 assert(await evaluate("document.querySelectorAll('#spellcasting-view [data-content-type=Truco]').length>0"));
 const before=db.prepare('SELECT stamina_gastada FROM personajes WHERE id=1').get().stamina_gastada;
 await evaluate(`document.querySelector('[data-trick-use="${trick}"]').click()`);
 await wait("!document.querySelector('#error:not([hidden])')");
 for(let i=0;i<100&&db.prepare('SELECT stamina_gastada FROM personajes WHERE id=1').get().stamina_gastada===before;i++)await new Promise(r=>setTimeout(r,20));
 assert.equal(db.prepare('SELECT stamina_gastada FROM personajes WHERE id=1').get().stamina_gastada,before+1);
 for(const width of [1365,390]){
  await call('Emulation.setDeviceMetricsOverride',{width,height:950,deviceScaleFactor:1,mobile:false},sessionId);
  await evaluate("document.querySelectorAll('#spellcasting-view .content-card').forEach(e=>{if(e.tagName==='DETAILS')e.open=true})");
  assert(await evaluate('document.documentElement.scrollWidth<=innerWidth'));
 }
 await call('Page.reload',{},sessionId);await wait("document.querySelector('#character-content .content-card')");
 await evaluate("document.querySelector('#nav-create').click()");
 const stars=catalogue(db).linajes.find(l=>l.codigo==='hijos_de_las_estrellas');
 await select('[name=linaje_id]',stars.id);
 const selector='[data-content="rasgos:'+premonition+'"]';
 const tags=await evaluate(`Array.from(document.querySelector(${JSON.stringify(selector)}).querySelectorAll('.content-trait'),e=>e.textContent)`);
 assert.deepEqual(tags,['Origen']);
 assert.equal(await evaluate("Array.from(document.querySelectorAll('.content-trait')).some(e=>e.textContent==='Capacidad')"),false);
 assert.deepEqual(errors,[]);
});
