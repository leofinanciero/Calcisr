import {conciliar,totalNeto,example,calculate,years,equal,states,month} from './fiscal.js'
import assert from 'node:assert/strict'
assert.equal(states.length,32)
assert.equal(month('2026-01-01'),'2025-12')
assert.equal(years('2025-01-02','2026-01-01'),0)
for(let i=0;i<1000;i++){
 let d=example(true),r=calculate(d)
 assert.deepEqual(r.errors,[])
 for(const p of r.rows){
 assert.ok(Math.abs(p.parts.reduce((n,x)=>n+x.local,0)-p.local)<.001)
 assert.ok(Math.abs((p.local>0?p.sat+p.local:p.federal)-p.total)<.001)
 assert.ok(p.parts.every(a=>a.n<=20&&a.n>=1))
 assert.equal(p.balance,p.total)
 assert.equal(round(p.balance+p.outside),round(p.federal+p.local))
 assert.ok(p.federal>=0&&p.gain>=0)
 }
}
let d=example()
assert.equal(calculate(d).totals.total,175746.8)
d.cd='2025-10-16'
assert.equal(calculate(d).log[1].dep,0)
d.cd='2025-10-15'
assert.equal(calculate(d).log[1].dep,3)
d.cd=d.td='1980-01-01'
assert.equal(calculate(d).log[1].dep,80)
d.kind=3;d.people=equal(1);d.people[0].home=true;d.udi=9
assert.equal(calculate(d).totals.total,0)
d.udi=3;assert.equal(calculate(d).totals.exempt,2100000)
d.total++;assert.ok(calculate(d).errors.length)
d.tol=1;assert.ok(!calculate(d).errors.length)
console.log('Pruebas fiscales correctas')
d=example();d.people=equal(12);d.people[0].t=1
assert.ok(calculate(d).errors.length)
d.people=equal(12);assert.equal(calculate(d).rows.length,12)
d=example();d.tc=0;d.cc=0;d.method=2
assert.equal(calculate(d).audit[0].v,480000)
d=example();d.kind=0;d.t=d.total;d.c=0;d.rate=0
assert.equal(calculate(d).totals.local,0)
d=example();d.people[0].t=100;d.people[0].c=0;d.people[1].t=0;d.people[1].c=100
assert.equal(calculate(d).rows[1].parts[0].local,0)
d=example();d.audit['4Cedular']=calculate(d).totals.local*2
assert.match(calculate(d).audit[4].hint,/duplicidad/)
import {catalog,localConfig} from './estatal.js'
import {sections} from './report.js'
const rates={Chihuahua:5,Guanajuato:5,Morelos:3,'Quintana Roo':5,'San Luis Potosí':3,Yucatán:5}
const regional=state=>({...example(),...localConfig(state),appraisal:4800000})
for(const state of states){
 const d=regional(state),r=calculate(d)
 assert.equal(r.totals.balance,r.totals.total,state)
 if(d.rate===3){
  assert.equal(r.totals.total,130348.64,state)
  assert.equal(r.totals.balance,130348.64,state)
  assert.equal(r.totals.sat,62251.42)
  assert.equal(r.totals.stateISR,113495.38)
  d.people[0].receipt=r.rows[0].stateISR
  assert.equal(calculate(d).totals.balance,130348.64)
  d.people[1].receipt=r.rows[1].stateISR
  assert.equal(calculate(d).totals.balance,130348.64)
  d.people.forEach(p=>{p.receipt=0;p.paid=34048.61;p.paymentDate=d.sale})
  d.mode=1
  const paidCase=calculate(d)
  assert.deepEqual(paidCase.errors,[])
  assert.equal(paidCase.totals.balance,paidCase.totals.sat)
  assert.ok(paidCase.totals.deduction>0)
  d.mode=0
 }
 if(!d.rate){
  assert.equal(r.totals.balance,175746.80,state)
  assert.equal(r.totals.total,r.totals.federal,state)
  for(const p of r.rows)assert.equal(p.balance,round(p.sat+p.stateISR),state)
 }
 assert.equal(d.rate,rates[state]??0,state)
 assert.equal(r.errors.length,0)
 assert.equal(r.totals.local,({0:0,5:113495.38,3:68097.22})[d.rate],state)
 assert.ok(catalog[state].links.every(([s,u])=>s&&new URL(u).hostname.endsWith('.gob.mx')||new URL(u).hostname.endsWith('.org.mx')))
 assert.ok(sections(d,r).at(-1).rows.some(a=>a[1]===catalog[state].links[0][1]))
 d.kind=3;d.udi=9;d.people.forEach(p=>p.home=true)
 const h=calculate(d)
 assert.equal(h.totals.federal,0)
 assert.equal(h.totals.local,state==='San Luis Potosí'?68097.22:0)
}
d=regional('San Luis Potosí')
d.people[0].senior=true
let mixedRows=calculate(d).rows
assert.ok(mixedRows[0].stateISR>0 && mixedRows[1].local>0)
assert.equal(mixedRows[0].balance,mixedRows[0].federal)
assert.equal(mixedRows[1].balance,round(mixedRows[1].sat+mixedRows[1].local))
d=regional('Chihuahua')
for(const [v,expected] of [[1000000,50],[1000000.01,40],[1750000,40],[1750000.01,30],[2450000,30],[2450000.01,20],[4250000,20],[4250000.01,0]]){
 d.total=v;d.t=v;d.c=0;d.kind=0;d.tc=100000;d.paid2026=true
 const r=calculate(d)
 assert.equal(r.region.discount,expected)
 assert.ok(Math.abs(r.totals.local-r.totals.gross*(100-expected)/100)<.02)
 d.paid2026=false;assert.equal(calculate(d).region.discount,0)
}
d=regional('San Luis Potosí');d.people=equal(1);d.kind=0;d.c=0;d.tc=50000;d.expenses=[]
for(let [sale,uma] of [['2026-01-31',113.14],['2026-02-01',117.31]]){
 d.sale=sale
 const limit=Number((6447*uma).toFixed(2))
 d.appraisal=d.t=d.total=limit-.01
 assert.equal(calculate(d).totals.local,0)
 d.appraisal=limit
 assert.ok(calculate(d).totals.local>0)
 d.people[0].senior=true;assert.equal(calculate(d).totals.local,0)
 d.people[0].senior=false
}
d=regional('Morelos');d.kind=0;d.t=d.total;d.c=0;d.people=equal(1);d.people[0].parcel=true
assert.equal(calculate(d).totals.total,0)
console.log('Catálogo, 32 fuentes, estímulos y umbrales correctos')
import {pesos,round,tariff} from './fiscal.js'
import {lookup} from './anexo9.js'
assert.deepEqual([pesos(1.49),pesos(1.50),pesos(1.51)],[1,1,2])
assert.equal(lookup('2023-07-18','2026-07-17'),1.09)
assert.equal(lookup('2023-07-18','2026-07-18'),1.08)
assert.equal(lookup('2023-07-18','2026-07-19'),1.13)
d=example()
let r=calculate(d)
assert.equal(r.totals.federal,175746.80)
assert.equal(r.totals.deduction,0)
assert.deepEqual(r.log.map(l=>l.factor),[1.7192,1.409,1.7192])
assert.deepEqual(r.log.map(l=>l.value),[928368,1502698.5,99025.92])
assert.deepEqual(r.rows[0].parts.map(x=>x.n),[12,7])
assert.equal(r.rows[0].sat,31125.71)
assert.equal(r.rows[0].stateISR,56747.69)
d.mode=1
d.people[0].paid=10000
assert.ok(calculate(d).errors.length)
d.people[0].paymentDate=d.sale
r=calculate(d)
assert.deepEqual(r.rows.map(p=>p.deduction),[10000,0])
assert.deepEqual(r.rows[0].parts.map(a=>a.deduction),[3750,6250])
assert.equal(r.totals.due,103495.38)
assert.equal(r.totals.gain,2259907.58)
d.people[0].paid=1e6
assert.ok(calculate(d).errors.length)
d=example();d.mode=2
assert.equal(calculate(d).totals.federal,163412.08)
d=example();d.annex=true;d.indices={}
assert.deepEqual(calculate(d).log.map(l=>l.factor),[1.7,1.39,1.7])
d=example();d.lastPublished=true
assert.equal(calculate(d).end,'2026-08')
d=example();d.ix={'2014-03':155}
assert.equal(calculate(d).log[0].factor,1)
d=example();d.tc=0;d.cc=0;d.method=2
d.kind=0;d.t=d.total;d.c=0;d.td=d.sale;d.people=equal(1);d.expenses=[];d.method=0;d.tc=2500000
d.rate=0
for(const [l,h,f,p] of tariff){
 for(const amount of [l,h??l+8000000]){
 d.t=d.total=d.tc+amount
 const row=calculate(d).rows[0]
 assert.equal(row.balance,row.federal)
 assert.equal(row.low,l)
 assert.equal(row.federal,round(f+(amount-l)*p/100))
 assert.equal(round(row.stateISR+row.sat),row.federal)
 assert.equal(row.stateISR,Math.min(row.federal,round(amount*.05)))
 }
}
d=example();d.kind=1;d.td=d.sale;d.expenses=[];d.people=equal(1)
assert.equal(calculate(d).log[1].dep,0)
d.kind=3;d.cd=d.sale;d.udi=24/7;d.people[0].home=true;d.mode=1
d.people[0].paid=10000;d.people[0].paymentDate=d.sale
r=calculate(d)
assert.equal(r.rows[0].deductRatio,.5)
assert.equal(r.totals.deduction,5000)
assert.equal(r.totals.exempt,2400000)
d=example();d.expenses.push({label:'Mejora',amount:100000,date:'2025-10-16',target:2,update:true})
assert.equal(calculate(d).log.at(-1).dep,0)
d.expenses.push({label:'Comisión',amount:5000,date:'2025-10-16',target:0,update:true,owner:1})
r=calculate(d)
assert.equal(round(r.rows[1].before-r.rows[0].before),r.log.at(-1).value)
assert.ok(r.log.at(-1).factor>1)
console.log('ISR, tarifa, avalúos, pagos, deducciones, exención y Anexo 9 correctos')
d=example()
r=calculate(d)
assert.equal(r.totals.balance,175746.8)
assert.equal(r.totals.sat,62251.42)
assert.equal(r.totals.local,113495.38)
assert.equal(r.totals.stateISR,113495.38)
for(const p of r.rows)assert.equal(p.balance,round(p.sat+p.due))
d=example();d.mode=1
for(const p of d.people)Object.assign(p,{paid:56747.69,paymentDate:d.sale})
r=calculate(d)
assert.equal(r.totals.balance,r.totals.sat)
d.people.forEach((p,i)=>p.receipt=r.rows[i].stateISR)
r=calculate(d)
assert.equal(r.totals.balance,55591.46)
assert.equal(r.totals.balance,r.totals.sat)
assert.equal(r.totals.due,0)
console.log('Conciliación del artículo 127 correcta')

for (const state of ['Morelos','Jalisco','Guanajuato']){
 const low={...regional(state),total:2630000,t:1000000,c:1630000}
 let z=calculate(low)
 assert.deepEqual(z.errors,[])
 assert.equal(z.totals.federal,1918.22)
 assert.equal(z.totals.stateISR,1918.22)
 assert.equal(z.totals.sat,0)
 assert.equal(z.totals.total,z.totals.local||z.totals.federal)
 assert.equal(z.totals.balance,z.totals.total)
 low.audit['6ISR art. 127']=4995.38
 assert.match(calculate(low).audit[6].hint,/sin limitarlo/)
 low.people.forEach((p,i)=>p.receipt=z.rows[i].stateISR)
 z=calculate(low)
 assert.equal(z.totals.balance,z.totals.local)
}
const unequal=regional('Morelos')
unequal.people.forEach((p,i)=>p.t=p.c=i?99:1)
const split=calculate(unequal)
assert.ok(split.rows[0].five>split.rows[0].federal&&split.rows[0].sat===0)
assert.ok(split.rows[1].sat>0)
assert.equal(split.totals.sat,split.rows[1].sat)
console.log('Tope por titular y saldo cero correctos')

const captura=[[1081.42,0,2816.22],[1049.62,0,2733.39],[1049.62,0,2733.39],[182981.09,139956.41,43024.68]]
const netos=captura.map(v=>totalNeto(...v))
assert.deepEqual(netos,[2816.22,2733.39,2733.39,182981.09])
assert.equal(round(netos.reduce((a,b)=>a+b)),191264.09)
assert.equal(totalNeto(1081.42,0,0),1081.42)
assert.equal(mixedRows[0].total,mixedRows[0].federal)
assert.equal(mixedRows[1].total,round(mixedRows[1].sat+mixedRows[1].local))
console.log('Resumen de cuatro titulares correcto')

for(const confirmation of [0,25653.84]){
 const a=conciliar(83084.28,57430.44,25653.84,0,confirmation)
 assert.equal(a.isrDue,57430.44)
 assert.equal(a.balance,83084.28)
 assert.equal(a.balance*2,166168.56)
 assert.equal(conciliar(83084.28,57430.44,25653.84,10000,confirmation).balance,73084.28)
 assert.equal(conciliar(83084.28,57430.44,0,0,confirmation).balance,round(83084.28-confirmation))
}
console.log('Conciliación de la segunda captura correcta')
