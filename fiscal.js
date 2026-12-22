import {lookup,edition} from './anexo9.js'
import {states,rate,context,referencias,localConfig} from './estatal.js'
export {states,rate}
import indices from './indices.js'
export const footer='Leovigildo Flores Campos, Asesor financiero, fiscal y contable. @leofinanciero 4731200537 https://bit.ly/m/leosoc'
export const sources=[
['LISR · Título IV, caps. IV y X, arts. 6 II, 93 XIX y XXVIII, 119–127, 147 y 152','https://www.diputados.gob.mx/LeyesBiblio/pdf/LISR.pdf'],
['Reglamento LISR · arts. 154, 155, 200, 201, 205 y 209','https://www.diputados.gob.mx/LeyesBiblio/regley/Reg_LISR_060516.pdf'],
['CFF · arts. 17-A y 20','https://www.diputados.gob.mx/LeyesBiblio/pdf/CFF.pdf'],
['RMF 2026 · regla 3.15.4, Anexo 8 A.I y C.II','https://www.sat.gob.mx/minisitio/NormatividadRMFyRGCE/documentos2026/rmf/anexos/Anexo-8-RMF-2026_DOF-28122025.pdf'],
['IDC · referencia de tarifas','https://idconline.mx/herramientas/fiscal-contable/tablas-y-tarifas-isr'],
['INEGI · INPC mensual','https://www.inegi.org.mx/app/indicesdeprecios/Estructura.aspx?idEstructura=112001700030'],
['BPS · serie INPC incorporada, 1969–nov 2026, precisión publicada en la tabla secundaria','https://bps.com.mx/indicadores/inpc/'],
['RMF 2026 · reglas 3.15.1, 3.15.4 a 3.15.6 y segundo transitorio','https://www.sat.gob.mx/minisitio/NormatividadRMFyRGCE/documentos2026/rmf/rmf/RMF_2026-DOF-28122025.pdf'],
['SAT · modificaciones de la RMF 2026','https://www.sat.gob.mx/minisitio/NormatividadRMFyRGCE/normatividad_rmf_rgce2026.html'],
['Anexo 9 · tabla prorrogada de 2025','https://sat.gob.mx/minisitio/NormatividadRMFyRGCE/documentos2025/rmf/anexos/Anexo9_RMF2025-DOF-07042025.pdf'],
['Anexo 9 · DOF 17 de julio de 2026','https://sat.gob.mx/minisitio/NormatividadRMFyRGCE/documentos2026/rmf/anexos/Anexo-9-RMF-2026_DOF-17072026.pdf'],
['Hacienda de Quintana Roo · contraste del INPC de agosto 1994 a noviembre 2026','https://shacienda.qroo.gob.mx/tributanet/ejecutables/calculaINPC.php'],
...referencias,
['Banxico · consultar UDI diaria','https://www.banxico.org.mx/tipcamb/main.do?page=udi']]
export const tariff=[[.01,10135.11,0,1.92],[10135.12,86022.11,194.59,6.4],[86022.12,151176.19,5051.37,10.88],[151176.2,175735.66,12140.13,16],[175735.67,210403.69,16069.64,17.92],[210403.7,424353.97,22282.14,21.36],[424353.98,668840.14,67981.92,23.52],[668840.15,1276925.98,125485.07,30],[1276925.99,1702567.97,307910.81,32],[1702567.98,5107703.92,444116.23,34],[5107703.93,null,1601862.46,35]]
export const kinds=['Solo terreno','Terreno y construcción simultáneos','Terreno y construcción posterior','Casa habitación']
export const modes=['Sin pago acreditado','Pago comprobado por titular','Simular pago íntegro al vender']
export const money=x=>Number(x).toLocaleString('es-MX',{style:'currency',currency:'MXN'})
export const round=x=>Math.round((x+1e-9)*100)/100
const sum=(a,k)=>a.reduce((s,p)=>s+Number(p[k]),0)
const pos=x=>Math.max(0,x)
export function equal(n){let v=Math.floor(10000/n)/100;return Array.from({length:n},(_,i)=>({name:'Participante '+(i+1),t:i?v:round(100-v*(n-1)),c:i?v:round(100-v*(n-1)),home:false}))}
export function example(random=false){
 const pick=n=>Math.floor(Math.random()*n),kind=random?pick(4):2,state=random?states[pick(32)]:'Guanajuato',people=equal(random?1+pick(12):2),total=random?(10+pick(320))*100000:4800000,t=kind?total*.375:total
 if(kind===3)people.forEach((p,i)=>p.home=!i||!!pick(2))
 if(!random){people[0].name='Ana López';people[1].name='Carlos Ruiz'}
 const td=random?(1995+pick(23))+'-03-12':'2014-03-12'
 return {state,kind,people,total,t,c:total-t,sale:'2026-10-15',tol:.01,...localConfig(state),appraisal:state==='San Luis Potosí'?total:'',udi:kind===3?8.8:'',synthetic:kind===3,td,cd:random?(2018+pick(9))+'-06-04':'2019-08-21',tc:t*.3,cc:(total-t)*.45,method:0,previous:false,annex:false,lastPublished:false,truncate:false,mode:0,ix:{},indices,tariff,audit:{},expenses:[{label:'Notaría y derechos',date:td,amount:round(total*.012),update:true,target:0}]}
}
export function month(d,prev=true){if(!d)return '';let [y,m]=d.split('-').map(Number);return new Date(Date.UTC(y,m-1-Number(prev),1)).toISOString().slice(0,7)}
export function years(a,b){return pos(+b.slice(0,4)-a.slice(0,4)-(b.slice(5)<a.slice(5)))}
export const pesos=v=>Math.floor((Math.round(v*100)+49)/100)
export const four=(v,truncate=false)=>(truncate?Math.floor(v*10000+1e-9):Math.round(v*10000+1e-9))/10000
// El resumen excluye el ISR destinado al estado sólo cuando el titular causa cedular.
// El saldo de pagos se concilia aparte con los comprobantes de ambos conceptos.
export const totalNeto=(federal,sat,local)=>round(local>0?sat+local:federal)
export function conciliar(federal,sat,local,paid,confirmed){
 const total=totalNeto(federal,sat,local)
 const isrDue=round(total-local-(local>0?0:confirmed))
 const due=round(local-paid)
 return {total,isrDue,due,balance:round(isrDue+due),outside:local>0?round(federal-sat-confirmed):0}
}
export function calculate(d){
 const region=context(d)
 const errors=[],warn=[],mix=d.kind!==0,home=d.kind===3,ps=d.people,price=+d.total,diff=round(+d.t+ +d.c-price),required=x=>x!==''&&isFinite(x)&&x>=0
 const check=(ok,msg)=>{if(!ok)errors.push(msg)}
 check([d.t,d.c,d.total,d.tol].every(x=>required(x)&&Math.abs(+x-round(+x))<1e-7),'Captura importes de venta y tolerancia con un máximo de dos decimales.')
 check(price>0&&d.t>0&&(!mix||d.c>0)&&required(d.tol)&&Math.abs(diff)<=+d.tol,'Revisa el desglose de venta. Diferencia '+money(diff))
 check(d.sale&&d.td&&d.td<=d.sale&&(!mix||d.kind===1||d.cd&&d.cd>=d.td&&d.cd<=d.sale),'Revisa las fechas de adquisición, terminación y venta.')
 if(region.custom)warn.push('Simulación manual. La tasa o proporción se aparta del catálogo estatal de 2026.')
 if(region.sl){
  check(d.appraisal>0&&isFinite(d.appraisal),'San Luis Potosí requiere el valor catastral o comercial de avalúo en Operación.')
  check(region.year,'El umbral de San Luis Potosí sólo está configurado para 2026.')
  check(ps.every(p=>p.localCosts==null||p.localCosts===''||required(p.localCosts)),'Revisa el costo ajustado estatal por titular.')
  warn.push('San Luis Potosí. Se distribuye el mayor valor en proporción a los ingresos. Revisa los costos estatales en Copropietarios. La regla sexta y el art. 36 Terdecies difieren para adultos mayores.')
 }
 if(region.ch&&region.year&&!d.paid2026&&price<=4250000)warn.push('No se aplicó el estímulo de Chihuahua. Confirma en Operación si se causa y paga en 2026.')
 if(!region.year)warn.push('La normativa estatal incluida corresponde sólo a 2026.')
 check([d.rate,d.base].every(x=>required(x)&&x<=100),'Tasa y base deben estar entre 0 y 100%.')
 check(ps.length>=1&&ps.length<=12&&ps.every(p=>p.name.trim()&&required(p.t)&&required(p.c)&&(+p.t+(mix?+p.c:0)>0))&&['t','c'].every(k=>Math.abs(sum(ps,k)-100)<1e-7),'Cada participación debe sumar 100% y cada titular debe tener participación.')
 check(!home||!ps.some(p=>p.home)||d.udi>0,'Captura la UDI de venta para la exención.')
 check(d.tariff.every(([l,h,f,r],i)=>required(l)&&required(f)&&required(r)&&r<=100&&(i===10||required(h)&&+h>=+l)&&+l===(i?round(+d.tariff[i-1][1]+.01):.01)),'La tarifa requiere rangos continuos desde $0.01 y cuotas válidas.')
 check(!Object.values(d.audit).some(v=>v!==''&&(!isFinite(v)||v<0)),'Revisa los montos del presupuesto. Usa cifras no negativas.')
 if(!d.sale.startsWith('2026'))warn.push('Venta fuera de 2026. Sustituye la tarifa por la del ejercicio aplicable.')
 if(home)warn.push((d.synthetic?'UDI sintética de prueba. ':'')+'Confirma UDI diaria, residencia, superficie elegible, escritura ante fedatario y ausencia de otra exención en los tres años anteriores.')
 if(d.method)warn.push(d.method===1?'Costo alternativo. Verifica soporte y procedencia. El 80% sólo se modela para obra con avalúo referido a su terminación conforme al art. 205 RLISR.':'Costo mínimo. Confirma la procedencia del piso del 10% y documenta el costo de adquisición.')
 if(d.previous&&!d.annex)warn.push('Comparación notarial exclusivamente. El mes anterior al origen difiere de los arts. 6, 121 y 124 LISR.')
 if(d.annex)check(region.year,'Las tablas de la regla 3.15.1 están configuradas para ventas de 2026.')
 if(d.mode===2)warn.push('Simulación. Se supone pagado todo el cedular en la fecha de venta, sin acreditar el pago.')
 if(d.tariff.some((a,i)=>a.some((v,j)=>+v!==+tariff[i][j])))warn.push('Tarifa modificada. Simulación distinta del Anexo 8 de 2026.')
 if(!d.annex&&Object.keys(d.ix).length)warn.push('La captura incluye índices manuales. Verifica su fuente y periodo.')
 if(d.method===1)check(mix&&d.kind!==1&&+d.cc>0,'El 80% del avalúo requiere obra posterior sin comprobación y avalúo referido a su terminación.')
 if(d.method===1&&home)check(d.cd>d.td,'Revisa la fecha de la obra posterior para el avalúo del art. 205.')
 if(d.method===2)warn.push('Se simula el mínimo de adquisición. El art. 121 I no sustituye la obligación de documentar la adquisición.')
 if(d.expenses.some(e=>!e.update&&e.amount>0))warn.push('Gastos sin actualizar por criterio de captura. Revisa el art. 121, último párrafo.')
 const expected=month(d.sale),end=d.lastPublished&&!d.annex&&expected?month(expected+'-01'):expected,index=m=>d.ix[m]??d.indices[m]??'',log=[]
 const method=d.annex?'Anexo 9 de '+edition(d.sale)+' · RMF 3.15.1':d.previous?'Comparación · mes previo al origen':'INPC · mes de adquisición, terminación o gasto'
 if(!d.annex&&d.lastPublished)warn.push('Se usa '+end+' como último INPC publicado. Verifica que '+expected+' no estuviera disponible a la fecha del cálculo.')
 if(!d.annex&&!d.lastPublished&&+d.sale.slice(-2)<=10)warn.push('Venta a inicio de mes. Verifica la publicación del INPC al calcular y selecciona el último disponible si procede.')
 function item(label,date,amount,building,update=true,ratio=1,payment=false){
  const start=month(date,d.previous),y=years(date,d.sale),dep=building?Math.min(80,3*y):0,active=update&&amount>0&&!!date&&date<d.sale&&(d.annex||start<end)
  check(date&&(payment||date<=d.sale)&&required(amount),'Revisa fecha y monto de '+label)
  if(active&&!d.annex)check(index(start)>0&&index(end)>0&&isFinite(index(start))&&isFinite(index(end)),'Falta INPC para '+label+' ('+start+' / '+end+').')
  let raw=active?(d.annex?lookup(date,d.sale):Math.max(1,index(end)/index(start)||1)):1
  if(!isFinite(raw))raw=1
  const factor=four(raw,d.truncate),value=round(amount*ratio*(1-dep/100)*factor)
  log.push({label,date,amount:+amount,ratio,y,dep,start,end,from:index(start),to:index(end),update,active,annex:d.annex,payment,raw,factor,value})
  return value
 }
 if(!d.method&&(+d.tc===0||mix&&!d.noSplit&&+d.cc===0))warn.push('Costo comprobado de cero. Verifica la documentación o el método alternativo.')
 const cd=d.kind===1?d.td:d.cd,minimum=d.method===2
 const split=mix&&cd===d.td&&d.method===0&&d.noSplit
 if(split)check(d.tc>0,'Captura el costo conjunto de adquisición.')
 if(split)warn.push('Adquisición sin desglose. Se aplica 20% al terreno y 80% a construcción sólo en el costo histórico (art. 124 I LISR). Revisa avalúo o valores catastrales conforme al art. 209 RLISR.')
 const land=item('Terreno',d.td,minimum?0:split?round(d.tc*.2):d.tc,false)
 const build=mix?item('Construcción',cd,minimum?0:split?round(d.tc-round(d.tc*.2)):d.cc,true,true,d.method===1?.8:1):0
 const weight=+d.t/(+d.t+ +d.c||1)
 const costs=[land,build],fees=[0,0],improvements=[0,0]
 const personal=ps.map(()=>[0,0])
 d.expenses.forEach(e=>{
  const improvement=e.label==='Mejora',holder=ps[e.owner-1]
  const ownerGross=holder?weight*holder.t+(1-weight)*holder.c:0
  const commonShare=holder&&ownerGross>0?weight*holder.t/ownerGross:weight
  const w=!mix||e.target===1?1:e.target===2||improvement?0:commonShare
  if(holder)check((!w||holder.t>0)&&(w===1||holder.c>0),'El rubro del gasto debe corresponder al titular seleccionado.')
  if(improvement)check(mix&&e.date>=cd,'La mejora requiere construcción previa.')
  const v=item(e.label,e.date,e.amount,improvement,e.update)
  log.at(-1).weight=w
  const specific=Number(e.owner)>0
  if(specific)check(!!ps[e.owner-1]&&!improvement,'Reasigna el titular del gasto.')
  const dest=improvement?improvements:specific&&personal[e.owner-1]?personal[e.owner-1]:fees
  if(specific)log.at(-1).owner=ps[e.owner-1]?.name
  dest[0]+=v*w;dest[1]+=v*(1-w)
 })
 const rows=ps.map((p,pi)=>{
  let parts=(mix?['t','c']:['t']).map((k,i)=>{
   let share=p[k]/100,y=years(i?cd:d.td,d.sale)
   return {label:i?'Construcción':'Terreno',share,y,n:Math.min(20,Math.max(y,1)),income:price*(i?1-weight:weight)*share,acquisition:costs[i]*share,improvement:improvements[i]*share,fee:fees[i]*share+personal[pi][i]}
  })
  const parcel=!mix&&!!p.parcel
  const income=sum(parts,'income'),exempt=parcel?income:home&&p.home?Math.min(income,d.udi*700000):0
  const portion=(income-exempt)/(income||1),deductRatio=four(portion)
  const floor=pos(income*.1-sum(parts,'acquisition'))
  if(floor>.000001)warn.push('Se aplicó el mínimo del art. 121 I por titular antes de mejoras. Verifica la documentación del costo.')
  for(const a of parts){
   a.priceShare=a.income/(income||1)
   a.cost=a.acquisition+floor*a.priceShare+a.improvement
   a.taxable=a.income*portion
   a.net=a.taxable-(a.cost+a.fee)*deductRatio
   if(!a.y&&a.share>0)warn.push('Antigüedad menor a un año. Se usa divisor 1 para el provisional y 0% de depreciación por años incompletos.')
  }
  const before=pos(sum(parts,'net'))
  const localIncome=region.sl?region.value*income/(price||1):income
  const localCosts=region.sl&&p.localCosts!=null&&p.localCosts!==''?+p.localCosts:sum(parts,'cost')+sum(parts,'fee')
  const localReason=!region.rule.rate&&!region.custom?'Sin cedular identificado':
   region.sl?(region.small?'Valor inferior a 6,447 UMA':p.senior?'Adulto mayor acreditado':'Sin exención estatal'):
   parcel&&region.parcel?'Derechos parcelarios':home&&p.home&&!p.noLocalHome?'Casa habitación':'Sin exención estatal'
  const localPortion=region.sl?(region.small||p.senior?0:1):parcel?(region.parcel?0:1):p.noLocalHome?1:portion
  const localBase=(!region.rule.rate&&!region.custom)?0:pos(localIncome*localPortion-localCosts*four(localPortion))
  const rawLocal=localBase*d.base*d.rate/10000,gross=round(rawLocal),local=round(rawLocal*(1-region.discount/100))
  const paid=d.mode===1?Number(p.paid||0):0
  const paymentDate=d.mode===1?p.paymentDate||'':d.sale
  if(d.mode===1){
   check(required(p.paid||0)&&paid<=local&&Math.abs(paid-round(paid))<1e-7,'El pago comprobado de '+p.name+' debe estar entre cero y el cedular calculado. Concilia diferencias en Auditoría.')
   if(paid)check(paymentDate&&paymentDate.slice(0,4)===d.sale.slice(0,4),'Registra la fecha del pago de '+p.name+' en el ejercicio de venta. Pagos de otro ejercicio requieren revisión.')
  }
  const eligible=d.mode===2?local:paid
  const updated=eligible?item('Cedular de '+p.name,paymentDate,eligible,false,true,1,true):0
  const deduction=round(updated*deductRatio)
  const localShare=d.mode===1&&p.paidLand!=null&&p.paidLand!==''&&mix&&paid>0?Number(p.paidLand)/paid:parts[0].priceShare
  if(eligible){
    check(localShare>=0&&localShare<=1&&(!localShare||p.t>0)&&(localShare===1||p.c>0),'Verifica la parte del cedular pagado de '+p.name+' que corresponde a terreno.')
    log.at(-1).weight=localShare
  }
  const mixed=mix&&cd!==d.td
  let rest=local,restDed=deduction
  parts.forEach((a,i)=>{
   a.local=i?rest:round(local*a.priceShare)
   a.deduction=i?restDed:round(deduction*localShare)
   rest=round(rest-a.local);restDed=round(restDed-a.deduction)
   a.balance=a.net-a.deduction
  })
  const positive=parts.reduce((s,a)=>s+pos(a.balance),0)
  const netGain=pos(sum(parts,'balance'))
  for(const a of parts){
   a.gain=mixed?pos(a.balance):netGain*pos(a.balance)/(positive||1)
   a.acc=a.gain/a.n
  }
  const crossed=mixed&&parts.some(a=>a.balance<-.005)&&positive>.005
  if(crossed)warn.push('Simulación con fechas distintas y pérdida en un rubro. Se muestran las ganancias positivas sin compensar automáticamente. Requiere revisión individual conforme a los arts. 121 y 122 LISR y 200 RLISR.')
  else if(sum(parts,'balance')<-.005)warn.push('Pérdida en la operación. No se calcula su aplicación anual ni en ejercicios posteriores (art. 122 LISR).')
  const gain=sum(parts,'gain'),acc=sum(parts,'acc'),baseTariff=round(acc)
  const [low,,fixed,pct]=d.tariff.find(([l,h])=>baseTariff>=l&&(h===null||baseTariff<=h))||[0,0,0,0]
  const tax=baseTariff>0?+fixed+pos(baseTariff-low)*pct/100:0
  const effective=tax/(acc||1)
  const provisional=mixed?parts.reduce((s,a)=>s+a.acc*effective*a.n,0):tax*parts[0].n
  const federal=round(pos(provisional)),five=round(pos(gain)*.05)
  const stateISR=Math.min(federal,five),sat=round(pos(federal-stateISR))
  if(five>federal)warn.push(p.name+' · Tope del art. 127. El 5% de la ganancia ('+money(five)+') supera el provisional. Corresponden '+money(stateISR)+' al estado por ISR y $0.00 al SAT.')
  // El cedular nunca acredita el ISR. Sólo se descuenta el entero federal confirmado.
  const confirmed=stateISR>0 && p.receipt===stateISR ? stateISR : 0
  parts.forEach((a,i)=>a.isr=i?round(federal-parts[0].isr):round(a.acc*effective*a.n))
  return {name:p.name,mixed,crossed,baseTariff,floor,paid,paymentDate,updated,deduction,deductRatio,satPayment:pesos(sat),statePayment:pesos(stateISR),localBase,localIncome,localCosts,localReason,localPortion,gross,parts,income,exempt,portion,before,local,gain,acc,low:+low,fixed:+fixed,pct:+pct,tax,effective,five,federal,stateISR,sat,confirmed,...conciliar(federal,sat,local,paid,confirmed)}
 })
 const totals=Object.fromEntries(['income','exempt','floor','paid','deduction','due','satPayment','statePayment','localBase','gross','before','local','gain','acc','federal','stateISR','sat','confirmed','outside','isrDue','balance','total'].map(k=>[k,round(sum(rows,k))]))
 const audit=[['Costos actualizados',round(costs[0]+costs[1]+improvements[1]+totals.floor),'Compara INPC y depreciación.'],['Gastos deducibles',round(fees[0]+fees[1]+personal.reduce((s,a)=>s+a[0]+a[1],0)),'Revisa fechas y actualización.'],['Ganancia gravable',totals.gain,'Verifica exención y deducción local.'],['ISR provisional',totals.federal,'Revisa tarifa y años por rubro.'],['Cedular',totals.local,'Verifica tasa y base local.'],['Cedular deducido',totals.deduction,'Revisa pago comprobado, proporción gravada y duplicidad.'],['ISR art. 127',totals.stateISR,'Verifica el tope por titular.'],['ISR al SAT',totals.sat,'Descuenta el art. 127 una sola vez.'],...log.filter(l=>l.active).map(l=>['Factor '+l.label,l.factor,'Posible error de INPC o redondeo.',true]),...log.filter(l=>['Construcción','Mejora'].includes(l.label)).map(l=>['Depreciación % '+l.label,l.dep,l.y?'Posible omisión de depreciación.':'Primer año incompleto, corresponde 0%.',true]),...rows.flatMap(p=>p.parts.map(a=>[p.name+' / '+a.label+' · cedular',a.local,'Comprueba el prorrateo por rubro.']))].map(([label,v,hint,scalar],i)=>{
  const key=i+label,x=d.audit[key],set=required(x),delta=set?+(x-v).toFixed(scalar?6:2):null,pct=set&&v?delta/v*100:null
  if(i===6&&set&&delta>0&&Math.abs(+x-sum(rows,'five'))<.01)hint='Se usó el 5% sin limitarlo al provisional de cada titular.'
  else if(i===3&&set&&totals.stateISR&&Math.abs(delta-totals.stateISR)<.01)hint='El presupuesto parece sumar otra vez el art. 127 al provisional.'
  else if(i===3&&set&&totals.stateISR&&Math.abs(+x-totals.sat)<.01)hint='Este importe coincide con el ISR neto al SAT. Compáralo en la fila ISR al SAT.'
  else if(i===2&&totals.deduction&&Math.abs(delta+totals.deduction)<.02||i===4&&totals.local&&Math.abs(delta-totals.local)<.02||i>=8&&!scalar&&set&&+x===totals.local&&delta)hint='Posible duplicidad del cedular.'
  return {key,label,v,x,set,delta,pct,scalar,hint:!set?'Sin comparar':!delta?'Coincide':hint,status:!set?'Pendiente':!delta?'Verde':pct!==null&&Math.abs(pct)<=1?'Ámbar':'Rojo'}
 })
 const simulation=!!(region.custom||!region.year||d.mode===2||d.previous&&!d.annex||rows.some(p=>p.crossed)||d.method===2||d.expenses.some(e=>!e.update&&e.amount>0)||warn.some(x=>x.startsWith('Tarifa modificada'))||home&&d.synthetic)
 return {simulation,method,region,errors:[...new Set(errors)],warn:[...new Set(warn)],rows,totals,log,audit,diff,index,end}
}
