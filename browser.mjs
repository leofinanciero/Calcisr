import {catalog} from './estatal.js'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
const b=await chromium.launch({channel:'chrome',headless:true})
try{
const p=await b.newPage({viewport:{width:1400,height:1000}})
p.setDefaultTimeout(15000)
p.on('pageerror',e=>console.log('ERROR',e.message))
p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,200))})
await p.goto(pathToFileURL(process.cwd()+'/index.html').href)
await p.waitForSelector('h1')
const click=async name=>p.getByRole('button',{name,exact:true}).first().click()
await p.screenshot({path:'pruebas/desktop.png'})
await p.setViewportSize({width:390,height:844})
console.log('mobile width',await p.evaluate(()=>document.body.scrollWidth))
await p.screenshot({path:'pruebas/mobile.png',fullPage:true})
await p.setViewportSize({width:1400,height:1000})
const stateSelect=p.locator('main section select').nth(1)
for(const [state,rule] of Object.entries(catalog)){
 await stateSelect.selectOption({label:state})
 assert.ok((await p.locator('#normativa .lawbox').innerText()).includes(rule.law),state)
 assert.equal(await p.locator('#normativa .lawbox a').count(),rule.links.length)
}
await stateSelect.selectOption({label:'San Luis Potosí'})
await p.locator('#normativa input').fill('5100000')
await p.locator('#normativa .lawbox').scrollIntoViewIfNeeded()
await p.locator('#normativa').screenshot({path:'pruebas/estado.png'})
await click('Resultados')
const [slp]=await Promise.all([p.waitForEvent('download'),click('Generar PDF Entregable')])
await slp.saveAs('pruebas/SLP.pdf')
await click('Caso base')
for(let name of ['Costos e INPC','Copropietarios 2','Auditoría','Resultados'])await click(name)
for(let name of ['Generar PDF Entregable','Exportar Excel']){
 let [dl]=await Promise.all([p.waitForEvent('download'),click(name)])
 await dl.saveAs('pruebas/'+dl.suggestedFilename())
}
await p.locator('input[type=file]').first().setInputFiles('pruebas/ISR-inmobiliario.pdf')
await p.waitForSelector('[role=dialog]')
console.log('reader',await p.locator('pre').textContent().then(t=>t.slice(0,90)))
await click('Cancelar')
await click('Caso base')
await click('Copropietarios 2')
for(let i=2;i<12;i++)await click('Agregar titular')
await click('Repartir por igual')
await click('Resultados')
for(let name of ['Generar PDF Entregable','Exportar Excel']){
 let [dl]=await Promise.all([p.waitForEvent('download'),click(name)])
 await dl.saveAs('pruebas/12-'+dl.suggestedFilename())
}
await click('Caso base')
await click('Costos e INPC')
const method=p.locator('label').filter({hasText:'Método para toda la operación'}).locator('select')
await method.selectOption({index:1})
assert.ok(await p.getByText('Anexo 9 de 2026',{exact:false}).count())
await method.selectOption({index:0})
await click('Copropietarios 2')
await p.locator('main section select').first().selectOption({index:1})
for(const node of await p.locator('main .expense').all()){
 await node.locator('label').filter({hasText:'Cedular pagado y comprobado'}).locator('input').fill('56747.69')
 await node.locator('input[type=date]').fill('2026-10-15')
}
await click('Resultados')
assert.ok((await p.locator('.totals').innerText()).includes('163,412.08'))
for(let name of ['Generar PDF Entregable','Exportar Excel']){
 let [dl]=await Promise.all([p.waitForEvent('download'),click(name)])
 await dl.saveAs('pruebas/Pagado-'+dl.suggestedFilename())
}
await click('Caso aleatorio')
}finally{await b.close()}
