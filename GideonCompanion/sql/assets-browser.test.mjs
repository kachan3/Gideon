import {openDatabase,makeServer} from './server.mjs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright-core');
const db=openDatabase(':memory:');
const server=makeServer(db);
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port;
let browser;
try{
 browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',headless:true});
 const p=await browser.newPage();
 p.setDefaultTimeout(3000);
 p.on('pageerror',e=>console.log(e.message));
 p.on('response',r=>{if(r.status()>=400)console.log(r.url(),r.status())});
 await p.goto(url+'/Companion/Assets');
 await p.waitForSelector('.sample');
 const count=()=>p.locator('.sample').count();
 console.log(p.url(),await count());
 assert.equal(await count(),40);
 assert.equal(await p.locator('.sample-top h2,.content-kind,.content-trait').filter({hasText:/^(Acción|Reacción|Atributo|Estado)$/i}).count(),0);
 for(const type of ['Acción','Reacción']){
  assert.ok(await p.locator('[data-content-type="'+type+'"] .content-actions .action-icon').count()>0);
 }
 const feats=p.locator('.sample > [data-content-type="Dote"]');
 assert.equal(await feats.count(),2);
 const combo=feats.filter({has:p.getByText('Combo',{exact:true})});
 assert.deepEqual((await combo.locator('.content-trait').allTextContents()).sort(),['Combo','Marcial']);
 assert.equal(await combo.locator('.content-kind').innerText().then(t=>t.toLowerCase()),'dote');
 assert.equal(await p.locator('.content-skill .content-facts').getByText('Progresión',{exact:true}).count(),0);
 assert.equal(await p.locator('#action-key .action-choice .action-icon').count(),2);
 assert.ok(await p.locator('.sample .content-heading .content-actions .action-icon').count()>0);
 assert.equal(await p.locator('.sample .content-facts .action-icon').count(),0);
 assert.equal(await p.locator('.sample').filter({hasText:'Experiencia'}).locator('.metric').getByText('Juramento',{exact:true}).count(),0);
 assert.equal(await p.locator('.content-actions').evaluateAll(items=>items.some(e=>/PA|reacción/i.test(e.textContent))),false);
 assert.equal(await combo.locator('.content-name .content-xp').count(),1);
 assert.equal(await combo.locator('.content-summary-facts').filter({hasText:'XP'}).count(),0);
 assert.ok(await p.locator('.content-skill .content-status').evaluateAll(items=>items.every(item=>getComputedStyle(item).color===getComputedStyle(item.parentElement).color)));
 assert.equal(await p.locator('.content-heading :is(.content-status,.content-summary-facts,.content-classifier:not(.content-kind))').count(),0);
 assert.deepEqual(await p.locator('.content-skill .content-name').allTextContents(),['Inteligencia','Medicina']);
 assert.deepEqual(await p.locator('.content-skill .content-body .content-status').allTextContents(),['Nivel 6 : 63%','Nivel 5 : 50%']);
 for(const width of [1280,876,390,320]){
 await p.setViewportSize({width,height:850});
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
 const rows=await p.locator('.content-skill-row').evaluateAll(rows=>rows.map(row=>{
  const box=selector=>row.querySelector(selector).getBoundingClientRect();
  return [box('summary').y-box('button').y,box('.content-status').right-box('summary').right];
 }));
 assert.equal(rows.length,2);
 assert.ok(rows.every(([y,x])=>Math.abs(y)<=1&&x<=0));
 assert.equal(await p.evaluate(()=>[...document.querySelectorAll('.sample')].some(x=>x.scrollWidth>x.clientWidth)),false);
 }
 assert.equal(await p.locator('[data-edit=epifanía]').count(),1);
 assert.ok(await p.locator('.epiphany-detail .epiphany-effect').count()>=4);
 await p.click('#toggle');assert.equal(await p.locator('.sample > details[open]').count(),0);
 await p.click('#toggle');
 await p.fill('#search','epifania');assert.equal(await count(),1);
 await p.click('[data-edit]');await p.fill('[name=nombre]','Mi muestra');await p.click('.primary');
 await p.reload();await p.waitForSelector('.sample');await p.fill('#search','Mi muestra');assert.equal(await count(),1);
 await p.click('[data-edit]');await p.click('#reset');await p.click('.primary');assert.equal(await count(),0);
 await p.fill('#search','');await p.click('text=Ficha');assert.equal(await p.locator('.skill-roll:disabled').count(),2);
 await p.goto(url);await p.click('a[href="Companion/Assets/"]');await p.waitForSelector('.sample');
 console.log('OK');
}finally{await browser?.close();server.close();db.close()}
