import {useRegistro,Registro} from './registro.jsx'
import {catalog,localConfig} from './estatal.js'
import React,{useState,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {Landmark,Building2,Users,ClipboardCheck,FileText,Calculator,Upload,Shuffle,FlaskConical,CheckCircle2,AlertCircle,ArrowRight,ChevronDown,Plus,Trash2,ShieldCheck,FileSpreadsheet,Printer,Scale,CalendarDays,MapPin,SlidersHorizontal,LockKeyhole,Info,ChartNoAxesCombined,ChevronRight,House,WalletCards,X} from 'lucide-react'
import {example,calculate,states,rate,footer,money,kinds,modes,equal,month,tariff,sources,round} from './fiscal.js'
import {balanceNote,sections,display,narrative,pdf,excel} from './report.js'
import {read} from './reader.js'
const tabs=[['Operación',Building2],['Costos e INPC',Calculator],['Copropietarios',Users],['Auditoría',ClipboardCheck],['Resultados',ChartNoAxesCombined]]
const fmt=x=>Number(x).toLocaleString('es-MX',{minimumFractionDigits:2,maximumFractionDigits:2})
function Field({label,v,set,type='number',options,prefix,suffix,disabled,icon:Icon}){
 const [focus,F]=useState(false),cash=prefix==='$',formatted=cash&&!focus&&v!==''&&v!=null
 return <label><span>{label}</span><div className="control">{Icon&&<Icon/>}{prefix&&<b>{prefix}</b>}{options?<><select value={v} disabled={disabled} onChange={e=>set(e.target.value)}>{options.map((o,i)=><option key={i} value={o}>{o}</option>)}</select><ChevronDown/></>:<input onWheel={e=>{if(e.currentTarget.type==="number")e.currentTarget.blur()}} value={formatted?fmt(v):v??''} type={formatted?'text':type} min={type==='number'?0:undefined} step="any" disabled={disabled} onFocus={()=>F(true)} onBlur={()=>F(false)} onChange={e=>set(e.target.value)}/>}{suffix&&<b>{suffix}</b>}</div></label>
}
function Title({icon:Icon,children,extra}){return <div className="heading"><i><Icon/></i><h2>{children}</h2>{extra}</div>}
function Note({children,ok=false,blue=false}){return <div className={'note '+(ok?'good':blue?'blue':'')}>{ok?<CheckCircle2/>:blue?<Info/>:<AlertCircle/>}<div>{children}</div></div>}
function Table({block:b}){return <div className="overflow-auto"><table><thead><tr>{b.head.map((h,i)=><th key={i}>{h}</th>)}</tr></thead><tbody>{b.rows.map((a,i)=><tr key={i}>{a.map((x,j)=><td key={j}>{display(x)}</td>)}</tr>)}</tbody></table></div>}
function Skyline(){return <svg className="sky" viewBox="0 0 230 160" fill="none" stroke="currentColor" strokeWidth=".9"><path d="M0 150L48 135V76L90 59V130M48 76L66 81V137M66 81L90 71M90 123V28L136 7L177 28V90M90 28L126 43L177 28M126 43V142M136 7V18M110 37V17M119 41V14M150 142V86L201 65L230 78M201 65V135M172 77V140M0 157L230 124"/>{Array.from({length:12},(_,i)=><path key={i} d={`M95 ${37+i*7}l26 10 M131 ${49+i*7}l39 -12 M53 ${84+i*4}l9 3 M155 ${91+i*4}l42 -16 M206 ${76+i*4}l25 11`}/>)}</svg>}
function Links({rule}){return <div className="flex flex-wrap gap-3 mt-3">{rule.links.map(([label,url])=><a key={url} href={url} target="_blank" rel="noreferrer">{label} ↗</a>)}</div>}
function Regional({open,d,r,patch}){
 const {rule,custom,ch,sl,year,discount,limit,uma,value,small}=r.region
 const [filter,filterBy]=useState('Todas')
 return <section id="normativa">
 <Title icon={Scale}>Cedular de {d.state}</Title>
 <div className="lawbox"><div className="flex flex-wrap gap-2 items-center justify-between"><h3>{rule.rate?rule.rate+'% sobre la ganancia':'Sin cedular identificado'}</h3><small>Ejercicio 2026</small></div>
 <p>{rule.law}</p>
 {!!rule.rate&&<><p><b>Base.</b> {rule.base}</p><p><b>Exenciones.</b> {rule.exempt}</p></>}
 <p>{rule.note}</p><Links rule={rule}/></div>
 {custom&&<Note>Simulación manual · {d.rate}% sobre {d.base}% de la base. <button className="mt-2" onClick={()=>patch({rate:rule.rate,base:100})}>Restaurar regla estatal</button></Note>}
 {!year&&<Note>El catálogo estatal sólo cubre ventas del ejercicio 2026.</Note>}
 {ch&&year&&<><label className="mt-4"><input type="checkbox" checked={!!d.paid2026} onChange={e=>patch({paid2026:e.target.checked})}/> Confirmo que el impuesto se causa y paga en 2026</label><Note blue>Estímulo aplicado al impuesto · {discount}% por operación de {money(d.total)}.</Note></>}
 {sl&&<div className="mt-4"><Field label="Valor catastral o comercial de avalúo" prefix="$" v={d.appraisal} set={v=>patch({appraisal:v})}/><Note blue>Valor de referencia {money(value)} · 6,447 UMA de {money(uma)} = {money(limit)}. {d.appraisal>0&&small?'Exenta por valor.':'Revisa el avalúo, los costos y la condición de adulto mayor en Copropietarios.'}</Note></div>}
 {open&&rule.rate>0&&validLocal(r)&&<div className="flex justify-between mt-5 font-semibold"><span>Base estatal consolidada</span><span>{money(r.totals.localBase*d.base/100)}</span></div>}
 <details><summary><MapPin/>Consultar las 32 entidades<ChevronDown/></summary>
 <p>Compraventa por persona física fuera de actividad empresarial. El art. 43 III de la LIVA permite establecer el impuesto. El pago federal del art. 127 LISR se muestra por separado.</p>
 <Field label="Filtrar entidades" v={filter} options={['Todas','Con cedular','Sin cedular identificado']} set={filterBy}/>
 {Object.values(catalog).filter(a=>filter==='Todas'||(filter==='Con cedular')===!!a.rate).map(a=><details key={a.state}><summary>{a.state} · {a.rate?a.rate+'%':'Sin cedular identificado'}<ChevronDown/></summary><p>{a.law}</p><p>{a.base} {a.exempt}</p><p>{a.note}</p><Links rule={a}/></details>)}</details></section>
}
function validLocal(r){return !r.errors.length}
function App(){
 const [d,D]=useState(()=>example()),[tab,T]=useState(0),[review,R]=useState(null),[msg,M]=useState(''),[year,Y]=useState(2026),[busy,B]=useState(false),file=useRef(),csv=useRef()
 const r=calculate(d),t=r.totals,mix=!!d.kind,valid=!r.errors.length,blocks=sections(d,r)
 const patch=o=>D(old=>{
 const next={...old,...o,...(o.sale!==undefined?{paid2026:false}:{})}
 if(!o.audit&&next.people.some(p=>p.receipt))next.people=next.people.map(p=>({...p,receipt:0}))
 return next
 }),set=k=>v=>patch({[k]:v}),go=i=>{T(i);window.scrollTo(0,0)},load=random=>{D(example(random));M(random?'Caso aleatorio cargado · datos sintéticos':'Caso base cargado · Guanajuato');go(0)}
 const input=(k,label,props={})=><Field label={label} v={d[k]} set={set(k)} {...props}/>,cash=(k,label,props={})=>input(k,label,{prefix:'$',...props}),date=(k,label,props={})=>input(k,label,{type:'date',...props}),choose=(k,label,options)=>input(k,label,{options,v:options[d[k]],set:v=>patch({[k]:options.indexOf(v),...(k==='method'&&d.noSplit?{noSplit:false,tc:round(d.tc*.2),cc:round(d.tc-round(d.tc*.2))}:{})})})
 const ix=m=><Field label={'INPC · '+(m||'sin fecha')} v={r.index(m)} set={v=>patch({ix:{...d.ix,[m]:v}})}/>
 const sum=k=>d.people.reduce((s,p)=>s+ +p[k],0)
 const person=(i,o)=>patch({people:d.people.map((p,j)=>j===i?{...p,...o}:p)})
 const expense=(i,o)=>patch({expenses:d.expenses.map((p,j)=>j===i?{...p,...o}:p)})
 async function upload(f){if(!f)return;B(true);try{R(await read(f))}catch{R({people:[],text:''})}finally{B(false)}}
 function confirm(){
 const {text,people,state,...values}=review
 let next={...example(),expenses:[],people:people.length?people:equal(1),...localConfig(state||d.state)}
 for(let k of ['sale','td','cd','total','t','c','tc','cc'])next[k]=values[k]??''
 if(next.c!==''&&+next.c===0){next.kind=0;next.c=0}
 calculate(next).audit.slice(0,5).forEach((a,i)=>next.audit[a.key]=values[i]??'')
 D(next);R(null);go(0);M('Presupuesto aplicado. Verifica tipo, porcentajes, gastos y criterios.')
 }
 async function importCsv(f){if(!f)return;let data={}
 for(let line of (await f.text()).split(/\r?\n/)){let [m,v]=line.trim().split(/[,;\t]/);if(/^\d{4}-(0[1-9]|1[0-2])$/.test(m)&&+v>0)data[m]=+v}
 patch({ix:{...d.ix,...data}});M(Object.keys(data).length+' índices importados. Formato AAAA-MM,valor con punto decimal.')}
 const checks=[['Desglose de venta',Math.abs(r.diff)<=d.tol&&d.total>0&&d.t>0&&(!mix||d.c>0)],['Fechas e índices',!r.errors.some(s=>/fecha|INPC/i.test(s))],['Participaciones',!r.errors.some(s=>s.includes('participación'))]]
 const {open,counter,unlock}=useRegistro()
 const result=tab===4,methods=['INPC · adquisición o gasto','Anexo 9 · RMF 3.15.1','Comparar mes previo al origen']
 return <><header><div className="wrap flex items-center justify-between"><div className="flex items-center gap-3"><div className="brand"><Landmark/></div><strong>Fiscal<span>Inmobiliario</span></strong></div><div className="flex items-center gap-5"><small className="hidden sm:flex items-center gap-2"><LockKeyhole/> Procesamiento local</small><span className="badge"><CalendarDays/> Ejercicio 2026</span></div></div></header>
 <main className="wrap">
 <div className="intro"><div><h1>Calculadora de ISR inmobiliario</h1>{counter}<p>Enajenación de inmuebles en México · ISR federal e impuesto cedular</p></div>
 <div className="actions"><button className="primary" disabled={busy} onClick={()=>file.current.click()}><Upload/>{busy?'Leyendo…':'Cargar PDF de presupuesto'}</button><input hidden type="file" accept=".pdf" ref={file} onChange={e=>{upload(e.target.files[0]);e.target.value=''}}/>
 <button onClick={()=>load(false)}><FlaskConical/>Caso base</button><button onClick={()=>load(true)} title="Caso de prueba aleatorio"><Shuffle/>Caso aleatorio</button></div></div>
 {msg&&<div className="flex justify-between items-center mb-3 text-sm text-teal-800">{msg}<button onClick={()=>M('')}><X/></button></div>}
 <nav>{tabs.map(([name,Icon],i)=><button key={name} aria-current={i===tab?'step':undefined} className={i===tab?'selected':''} onClick={()=>go(i)}><Icon/>{name}{i===2&&<em>{d.people.length}</em>}</button>)}</nav>
 {!open&&tab>=3?<Registro unlock={unlock}/>:<div className={result?'':'layout'}><div className="min-w-0 space-y-5">
 {tab===0&&<><section><Title icon={Building2}>Datos de la operación</Title>
 <div className="grid2"><div className="sm:col-span-2">{input('kind','Tipo de inmueble', {icon:House,options:kinds,v:kinds[d.kind],set:v=>{let k=kinds.indexOf(v);patch({kind:k,noSplit:false,...(!k?{t:d.total,c:0,method:d.method===1?0:d.method,expenses:d.expenses.filter(e=>e.label!=='Mejora')}:{} )})}})}</div>
 {date('sale','Fecha de venta')}{input('state','Entidad federativa',{icon:MapPin,options:states,set:v=>patch({...localConfig(v),people:d.people.map(p=>({...p,senior:false,noLocalHome:false,localCosts:'',paid:'',paymentDate:'',paidLand:''}))})})}
 </div>
 {d.kind===3&&<div className="mt-5 space-y-3">{input('udi','Valor de la UDI a la venta',{set:v=>patch({udi:v,synthetic:false})})}<Note blue>Hasta {money(d.udi*700000)} por titular acreditado. Marca a quienes cumplan los requisitos en Copropietarios. {d.synthetic?'UDI sintética, sustituir.':''}</Note></div>}
 <hr/><div className="flex justify-between items-center mb-4"><h3>Valores de venta</h3><small>MXN</small></div>
 <div className="grid2"><div className="sm:col-span-2 price">{cash('total','Precio total de venta',{set:v=>patch({total:v,...(!mix?{t:v}:{})})})}</div>
 {cash('t','Valor del terreno',{disabled:!mix})}{cash('c','Valor de la construcción',{disabled:!mix})}</div>
 <div className="mt-4"><Note ok={checks[0][1]}>{checks[0][1]?'El desglose coincide con el precio de venta.':'Revisa los importes de terreno y construcción.'} <strong>Diferencia {money(r.diff)}</strong></Note></div>
 <details><summary><SlidersHorizontal/>Configuración fiscal y tolerancia <ChevronDown/></summary><div className="grid2">{cash('tol','Tolerancia de suma')}{input('base','Base del cedular',{suffix:'%'})}{input('rate','Tasa estatal',{suffix:'%'})}{choose('mode','Conciliación',modes)}</div><p>Los cambios de tasa o base generan una simulación manual. Consulta la ficha estatal a continuación. El desglose se normaliza al total dentro de la tolerancia.</p></details>
 </section><Regional open={open} d={d} r={r} patch={patch}/></>}
 {tab===1&&<><section><Title icon={Calculator}>Costos de adquisición</Title><div className="grid2">
 {mix?choose('method','Método de costo',['Comprobado','80% del avalúo de obra','Mínimo del 10%']):input('method','Método de costo',{options:['Comprobado','Mínimo del 10%'],v:d.method?'Mínimo del 10%':'Comprobado',set:v=>patch({method:v==='Comprobado'?0:2})})}
 {choose('mode','Tratamiento del cedular',modes)}
 {d.kind===1&&d.method===0&&<label className="sm:col-span-2"><input type="checkbox" checked={!!d.noSplit} onChange={e=>patch({noSplit:e.target.checked,tc:e.target.checked?round(+d.tc+ +d.cc):round(+d.tc*.2),cc:e.target.checked?'':round(+d.tc-round(+d.tc*.2))})}/> No se puede separar el costo de adquisición. Asignar 20% al terreno y 80% a la construcción (art. 124 I).</label>}
 {date('td','Adquisición del terreno')}{cash('tc',d.noSplit?'Costo conjunto de adquisición':'Costo de terreno',{disabled:d.method===2})}
 {mix&&<>{date('cd','Adquisición o terminación',{disabled:d.kind===1,v:d.kind===1?d.td:d.cd})}{cash('cc',d.method===1?'Avalúo de construcción':'Costo de construcción',{disabled:d.method===2||d.noSplit,v:d.noSplit?round(+d.tc-round(+d.tc*.2)):d.cc})}</>}
 </div>{!!d.method&&<Note>{r.warn.find(w=>w.startsWith('Costo'))}</Note>}
 {d.method===2&&<p>El mínimo sustituye los costos de adquisición. No se usan los montos desactivados.</p>}
 <p>Captura sólo gastos procedentes, pagados y documentados. Registra el cedular únicamente en Copropietarios. Las mejoras excluyen conservación y mantenimiento.</p>
 <hr/><div className="flex justify-between items-center"><h3>Mejoras y gastos</h3><button onClick={()=>patch({expenses:[...d.expenses,{label:'Notaría y derechos',date:d.sale,amount:0,target:0,update:true}]})}><Plus/>Agregar</button></div>
 {d.expenses.map((e,i)=>{let labels=['Notaría y derechos','Comisión','Avalúo',...(mix?['Mejora']:[])],dest=['Proporcional','Terreno','Construcción'];return <div className="expense" key={i}><div className="grid2">
 <Field label="Concepto" options={labels} v={e.label} set={v=>expense(i,{label:v,update:true,owner:0,target:v==='Mejora'?2:0})}/><Field label="Monto" prefix="$" v={e.amount} set={v=>expense(i,{amount:v})}/><Field type="date" label="Fecha del gasto" v={e.date} set={v=>expense(i,{date:v})}/>{mix&&<Field label="Aplicación" options={dest} v={dest[e.target]} disabled={e.label==='Mejora'} set={v=>expense(i,{target:dest.indexOf(v)})}/>}
 {e.label!=='Mejora'&&<Field label="Titular del gasto" options={['Común',...d.people.map((p,i)=>(i+1)+' · '+p.name)]} v={e.owner?(e.owner+' · '+d.people[e.owner-1]?.name):'Común'} set={v=>expense(i,{owner:parseInt(v)||0})}/>}</div>
 <div className="flex justify-between mt-3"><label><input type="checkbox" checked={e.update} disabled={e.label==='Mejora'} onChange={()=>expense(i,{update:!e.update})}/> Actualizar por INPC</label><button onClick={()=>patch({expenses:d.expenses.filter((_,j)=>i!==j)})}><Trash2/>Quitar</button></div></div>})}</section>
 <section><Title icon={ChartNoAxesCombined}>Actualización de deducciones</Title><div className="grid2">
 <Field label="Método para toda la operación" options={methods} v={methods[d.annex?1:d.previous?2:0]} set={v=>patch({annex:v===methods[1],previous:v===methods[2],lastPublished:false})}/>
 {!d.annex&&<Field label="Factor a 4 decimales" options={['Redondear','Truncar']} v={d.truncate?'Truncar':'Redondear'} set={v=>patch({truncate:v==='Truncar'})}/>}
 {!d.annex&&[...new Set([r.end,...r.log.filter(l=>l.active).map(l=>l.start)])].filter(Boolean).map(m=><div key={m}>{ix(m)}</div>)}</div>
 {!d.annex&&<label className="mt-5"><input type="checkbox" checked={d.lastPublished} onChange={e=>patch({lastPublished:e.target.checked})}/> El INPC del mes previo aún no se publicó. Usar el último disponible.</label>}
 <p>{d.annex?r.method+' según tiempo transcurrido, sin multiplicar de nuevo por INPC.':'INPC de '+r.end+' ÷ INPC de origen. Mínimo 1. Sin ajuste si no transcurre el periodo.'} Obra y mejoras disminuyen 3% por año completo hasta el 80%.</p>
 {r.warn.filter(x=>/inicio de mes|Comparación notarial|sin actualizar/.test(x)).map(x=><Note key={x}>{x}</Note>)}{open&&<Table block={blocks[3]}/>}
 <details><summary>Histórico y actualización manual<ChevronDown/></summary><p>Base segunda quincena de julio de 2018. CSV de dos columnas, por ejemplo 2025-12,143.042</p><div className="actions my-4"><Field label="Año" options={Array.from({length:58},(_,i)=>2026-i)} v={year} set={Y}/><button onClick={()=>csv.current.click()}><Upload/>Importar CSV</button><input ref={csv} type="file" hidden accept=".csv,.txt" onChange={e=>{importCsv(e.target.files[0]);e.target.value=''}}/></div><div className="grid2">{Array.from({length:12},(_,i)=><div key={i}>{ix(year+'-'+String(i+1).padStart(2,'0'))}</div>)}</div></details></section>
 <section><details><summary>Tarifa ISR provisional 2026 · Anexo 8 A.I<ChevronDown/></summary><p>Anexo 8 · 11 rangos. <a href={sources[4][1]} target="_blank">Consultar IDC</a></p><div className="overflow-auto"><table><thead><tr>{blocks.at(-3).head.map(v=><th key={v}>{v}</th>)}</tr></thead><tbody>{d.tariff.map((row,i)=><tr key={i}>{row.map((v,j)=><td key={j}>{v===null?'En adelante':<Field v={v} set={x=>patch({tariff:d.tariff.map((a,k)=>i===k?a.map((b,l)=>l===j?x:b):a)})}/>}</td>)}</tr>)}</tbody></table></div><button onClick={()=>patch({tariff})}>Restaurar tarifa</button></details></section></>}
 {tab===2&&<section><Title icon={Users}>Copropietarios · {d.people.length}/12</Title>
 <div className="actions"><button disabled={d.people.length===12} onClick={()=>patch({people:[...d.people,{name:'Participante '+(d.people.length+1),t:0,c:0,home:false}]})}><Plus/>Agregar titular</button><button onClick={()=>patch({people:equal(d.people.length).map((p,i)=>({...d.people[i],t:p.t,c:p.c}))})}>Repartir por igual</button></div>
 <div className="mt-4">{choose('mode','Deducción del impuesto cedular',modes)}</div>
 <p>El cedular estimado no se deduce automáticamente. Captura pagos respaldados por comprobante. Si no se identifica el rubro, se distribuyen por precio de venta. La simulación no registra un desembolso real.</p>
 {d.kind===3&&<Note blue>Marca sólo a quien acredite los requisitos del art. 93 XIX a). Confirma domicilio, superficie, formalización y tres años sin usar la exención.</Note>}
 {d.people.map((p,i)=><div className="expense" key={i}><div className="owner"><Field label="Nombre o alias" type="text" v={p.name} set={v=>person(i,{name:v.slice(0,60)})}/>{['t','c'].map(k=><Field key={k} label={k==='t'?'Terreno':'Construcción'} suffix="%" v={p[k]} disabled={!mix&&k==='c'} set={v=>person(i,{[k]:v,...(!mix?{c:v}:{})})}/>)}<button aria-label="Eliminar titular y sus gastos individuales" title="Eliminar titular y sus gastos individuales" disabled={d.people.length===1} onClick={()=>patch({people:d.people.filter((_,j)=>i!==j),expenses:d.expenses.filter(e=>e.owner!==i+1).map(e=>e.owner>i+1?{...e,owner:e.owner-1}:e)})}><Trash2/></button></div>
 {d.kind===3&&<label className="mt-4"><input type="checkbox" checked={p.home} onChange={()=>person(i,{home:!p.home})}/> Acredita exención federal de casa habitación {open&&money(r.rows[i].exempt)}</label>}
 {d.kind===3&&p.home&&!!r.region.rule.rate&&!r.region.sl&&<label className="mt-3"><input type="checkbox" checked={!p.noLocalHome} onChange={e=>person(i,{noLocalHome:!e.target.checked})}/> También acredita los requisitos estatales de vivienda</label>}
 {!mix&&<label className="mt-3"><input type="checkbox" checked={!!p.parcel} onChange={e=>person(i,{parcel:e.target.checked})}/> Primera transmisión de derechos parcelarios acreditada conforme al art. 93 XXVIII LISR. {r.region.parcel?'Exención federal y estatal.':'Sólo exención federal.'}</label>}
 {r.region.sl&&<><label className="mt-4"><input type="checkbox" checked={!!p.senior} onChange={e=>person(i,{senior:e.target.checked})}/> Adulto mayor que acredita vender su única propiedad, casa habitación, sin este beneficio en tres años</label><div className="mt-3"><Field label="Costo ajustado y deducciones estatales de este titular (opcional)" prefix="$" v={p.localCosts??''} set={v=>person(i,{localCosts:v})}/><small>En blanco se usan los costos y gastos federales antes de exención.</small></div></>}
 {d.mode===1&&<><div className="grid2 mt-4"><Field label="Cedular pagado y comprobado" prefix="$" v={p.paid??''} set={v=>person(i,{paid:v})}/><Field type="date" label="Fecha efectiva de pago" v={p.paymentDate??''} set={v=>person(i,{paymentDate:v})}/>{mix&&p.paid>0&&<Field label="Del pago, monto identificado de terreno (opcional)" prefix="$" v={p.paidLand??''} set={v=>person(i,{paidLand:v})}/>}</div>{open&&<p>Determinado {money(r.rows[i].local)} · Deducible para ISR {money(r.rows[i].deduction)}</p>}</>}
 {open&&valid&&r.rows[i].stateISR>0&&<><label className="mt-4"><input type="checkbox" checked={!!r.rows[i].confirmed} onChange={e=>D({...d,people:d.people.map((a,j)=>i===j?{...a,receipt:e.target.checked?r.rows[i].stateISR:0}:a)})}/> Confirmo el entero del ISR del art. 127 por {money(r.rows[i].stateISR)}</label><small>Con cedular, el neto SAT ya excluye este importe. Marca sólo con comprobante del ISR de esta operación. El recibo del cedular es distinto. Si editas la operación, vuelve a confirmar.</small></>}
 {open&&!!d.rate&&valid&&<p>{r.rows[i].localReason} · Base local {money(r.rows[i].localBase*d.base/100)} · Cedular {money(r.rows[i].local)}</p>}</div>)}
 <Note ok={checks[2][1]}>Terreno {round(sum('t'))}% · Construcción {round(sum('c'))}% · Cada columna debe sumar 100%.</Note></section>}
 {tab===3&&<section><Title icon={ClipboardCheck}>Auditoría notarial</Title><p>El ISR provisional incluye el art. 127. Captura gastos actualizados sin cedular y compara el cedular deducido por separado. Diferencia = presupuesto menos cálculo. Verde indica coincidencia, ámbar hasta 1% y rojo más de 1% o base cero con diferencia.</p>
 <details open><summary>Comparar con presupuesto<ChevronDown/></summary><div className="overflow-auto"><table><thead><tr>{['Concepto','Cálculo','Notaría','Diferencia','Variación'].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{r.audit.map(a=><React.Fragment key={a.key}><tr><td>{a.label}</td><td>{a.scalar?a.v:money(a.v)}</td><td><Field v={a.x} set={v=>patch({audit:{...d.audit,[a.key]:v}})}/></td><td>{!a.set?'—':a.scalar?a.delta:money(a.delta)}</td><td className={a.status}>{a.pct===null?'—':round(a.pct)+'%'}</td></tr>{a.set&&<tr><td colSpan="5" className={a.status}>● {a.status} · {a.hint}</td></tr>}</React.Fragment>)}</tbody></table></div></details></section>}
 {result&&valid&&<><section><Title icon={WalletCards}>Resumen por participante · MXN</Title>{r.simulation&&<Note>Simulación sujeta a revisión. Consulta los criterios en el resumen ejecutivo.</Note>}<div className="totals"><Table block={blocks[0]}/></div><h3 className="my-4">Distribución y saldo neto</h3><Table block={blocks.find(b=>b.title.startsWith('Distribución del ISR'))}/><p>{balanceNote(t)}</p>
 <details><summary>Memoria de cálculo por participante<ChevronDown/></summary>{blocks.slice(2,-1).map((b,i)=><div key={i}><h3 className="my-4">{b.title}</h3><Table block={b}/></div>)}</details></section>
 <section><Title icon={FileText}>Resumen ejecutivo</Title>{narrative(d,r).map((x,i)=><p key={i}>{x}</p>)}<h3 className="mt-6">Fuentes y referencias</h3>{[...r.region.rule.links,...sources].map(([s,url])=><a className="block mt-2 text-sm" key={s} href={url} target="_blank" rel="noreferrer">{s} ↗</a>)}</section>
 <div className="actions justify-end"><button onClick={()=>pdf(d,r,true)}><Printer/>Imprimir</button><button onClick={()=>excel(d,r)}><FileSpreadsheet/>Exportar Excel</button><button className="primary" onClick={()=>pdf(d,r)}><FileText/>Generar PDF Entregable</button></div></>}
 {!valid&&<Note>{r.errors.map(e=><div key={e}>{e}</div>)}Corrige la captura para habilitar el entregable.</Note>}
 {!result&&<div className="flex justify-between items-center">{tab?<button onClick={()=>go(tab-1)}>Anterior</button>:<span/>}<button className="next" onClick={()=>go(tab+1)}>{tab===3?'Ver resultados':'Siguiente · '+tabs[tab+1][0]}<ArrowRight/></button></div>}
 </div>
 {!result&&<aside>{!open?<section><Title icon={LockKeyhole}>Resumen fiscal</Title><p>Regístrate una sola vez para consultar tu saldo, auditar y descargar los resultados.</p><button className="mt-4" onClick={()=>go(4)}>Ver resultados</button></section>:<><div className="summary"><Skyline/><div className="relative"><div className="flex items-center gap-2 font-semibold"><ChartNoAxesCombined/>Resumen fiscal</div>
 <div className="mt-7 text-sm text-slate-300">{r.simulation?"Simulación · total neto":"Total neto del resumen"}</div><div className="big">{valid?money(t.total):'—'}</div>
 <div className="bar"><div style={{width:(valid&&t.total?(t.total-t.local)/t.total*100:0)+'%'}}/><div style={{flex:valid&&t.total?1:0}}/></div>
 {['ISR provisional · art. 126','ISR al estado · art. 127','ISR neto al SAT','Cedular local'].map((l,i)=><div className={'stat '+(i===2?'border-t border-white/20 pt-3':'')} key={l}><span>{i>=2&&<u className={i===3?'violet':''}/>}{l}</span><strong>{valid?money([t.federal,t.stateISR,t.sat,t.local][i]||0):'—'}</strong></div>)}
 {valid&&t.balance!==t.total&&<div className="stat border-t border-white/20 pt-3"><span>Saldo neto</span><strong>{money(t.balance)}</strong></div>}<div className="text-xs text-slate-300 mb-3">{balanceNote(t)}</div>
 <div className="stat border-t border-white/20 pt-4 mt-5"><span>Ganancia gravable</span><strong>{valid?money(t.gain):'—'}</strong></div></div></div>
 {t.paid>0&&valid&&<Note blue>Cedular pagado {money(t.paid)}</Note>}</>}<section><Title icon={ShieldCheck}>Validaciones</Title>{checks.map(([s,ok],i)=><button className="check" key={s} onClick={()=>go(i)}>{ok?<CheckCircle2/>:<AlertCircle className="text-orange-600"/>}{s}<small>{ok?['Cuadra','Completos','100%'][i]:'Revisar'}</small></button>)}</section>
 <button className="local" onClick={()=>{go(0);setTimeout(()=>{let el=document.getElementById('normativa');el.scrollIntoView({behavior:'smooth'})},50)}}><MapPin/>{d.state} · {r.region.custom?d.rate+'% manual':d.rate?d.rate+'% cedular':'Sin cedular identificado'}<ChevronRight/></button>
 </aside>}</div>}</main>
 <footer>{footer}</footer>
 {review&&<div className="overlay"><section role="dialog" aria-modal="true"><Title icon={FileText}>Revisar presupuesto<button className="float-right" onClick={()=>R(null)}><X/></button></Title><Note blue={!!review.text.trim()}>{review.text.trim()?'Extracción tentativa. Contrasta cada importe con el documento.':'Sin texto legible. Captura los datos manualmente.'} Al confirmar se reemplazará el caso. Campos vacíos requieren revisión. Indica de 1 a 12 titulares para continuar. El reparto inicial es igualitario.</Note>
 <details><summary>Texto extraído<ChevronDown/></summary><pre className="whitespace-pre-wrap text-xs">{review.text}</pre></details>
 <div className="grid2 mt-5">{Object.entries({state:'Entidad (si está vacía se conserva la actual)',sale:'Fecha de venta',total:'Precio total',t:'Valor del terreno',c:'Construcción (0 si no hay)',td:'Adquisición',cd:'Terminación',tc:'Costo terreno',cc:'Costo construcción',0:'Costos actualizados',1:'Gastos deducibles',2:'Ganancia gravable',3:'ISR provisional',4:'Cedular'}).sort(([a],[b])=>Number(+a>=0)-Number(+b>=0)).map(([k,label])=><Field key={k} label={label} options={k==='state'?['',...states]:undefined} type={['sale','td','cd'].includes(k)?'date':'number'} v={review[k]??''} set={v=>R({...review,[k]:v})}/>)}
 <Field label="Número de titulares" options={[...(review.people.length?[]:[0]),...Array.from({length:12},(_,i)=>i+1)]} v={review.people.length} set={v=>R({...review,people:equal(+v).map((p,i)=>({...p,name:review.people[i]?.name||p.name}))})}/>
 {review.people.map((p,i)=><Field key={i} type="text" label={'Titular '+(i+1)} v={p.name} set={v=>R({...review,people:review.people.map((a,j)=>i===j?{...a,name:v.slice(0,60)}:a)})}/>)}</div><div className="actions mt-6 justify-end"><button onClick={()=>R(null)}>Cancelar</button><button disabled={!review.people.length} className="primary" onClick={confirm}>Confirmar datos</button></div></section></div>}
 </>
}
createRoot(document.getElementById('root')).render(<App/>)
