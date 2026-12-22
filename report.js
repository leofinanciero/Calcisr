import {catalog} from './estatal.js'
import {jsPDF} from 'jspdf'
import {autoTable} from 'jspdf-autotable'
import ExcelJS from 'exceljs'
import {footer,money,kinds,modes,sources,round} from './fiscal.js'
export const summary=['Participante','ISR art. 126','ISR al estado · 127','Neto SAT','Cedular local','Total neto']
export const line=p=>[p.name||'Total',p.federal,p.stateISR,p.sat,p.local,p.total]
export const balanceNote=t=>{
 const included=round(t.stateISR-t.confirmed-t.outside)
 return 'Saldo neto = ISR del resumen pendiente + cedular pendiente. '+
 (t.local?'Con cedular se usa el neto SAT. ':'')+
 (included>0?'Sin cedular se incluye el ISR al estado aún no confirmado. ':'')+
 (t.outside>0?'El saldo neto excluye '+money(t.outside)+' de ISR del art. 127 sin entero confirmado. Verifica su pago por separado. ':'')+
 (t.confirmed?'ISR del art. 127 confirmado por '+money(t.confirmed)+'. Se reconoce una sola vez.':'')
}
export function narrative(d,r){
 const t=r.totals
 return ['Para '+r.rows.length+' titular(es), la venta de '+money(t.income)+' en '+d.state+' deja una ganancia gravable de '+money(t.gain)+'. El total neto del resumen es de '+money(t.total)+' ('+(100*t.total/d.total).toFixed(2)+'% del precio). Ingreso exento de '+money(t.exempt)+'.',
 'ISR provisional '+money(t.federal)+' menos art. 127 '+money(t.stateISR)+' = neto SAT '+money(t.sat)+'. '+balanceNote(t),
 modes[d.mode]+'. Pago local registrado de '+money(t.paid)+', deducción para ISR de '+money(t.deduction)+' y saldo neto de '+money(t.balance)+' antes del ajuste de pago. No se acredita el cedular contra el ISR.',

 (r.region.rule.rate||r.region.custom?'Un punto porcentual adicional en la tasa local incrementaría el cedular en '+money(t.localBase*d.base/10000*(1-r.region.discount/100))+' antes del efecto en ISR. ':'Sin cedular inmobiliario identificado en la legislación revisada. ')+'Estimación para personas físicas fuera de actividad empresarial. Confirma documentos y requisitos locales.',
 'Pago provisional de la operación. El impuesto anual del art. 120 requiere otros ingresos y la tasa de la parte no acumulable. Esta estimación no acredita una retención ni sustituye el documento del fedatario (RMF 3.15.5).',
 ...r.warn]
}
export function sections(d,r){
 const {rule,custom,sl,ch,uma,limit,value,discount}=r.region
 const t=r.totals,blocks=[],add=(title,head,rows)=>blocks.push({title,head,rows}),pair=(title,rows)=>add(title,['Concepto','Detalle'],rows)
 add((r.simulation?'Simulación':'Resumen')+' por participante · MXN',summary,[...r.rows.map(line),line(t)])
 pair('Lectura del resultado',narrative(d,r).map((v,i)=>[i<4?['Resultado','Distribución','Conciliación','Sensibilidad'][i]:i===4?'Alcance':'Revisión',v]))
 pair('Parámetros de la operación',[['Inmueble',kinds[d.kind]+' · '+d.state+' · '+d.sale],['Venta',money(d.total)+' · Terreno '+money(d.t)+' · Construcción '+money(d.c)],['Tolerancia',money(d.tol)+' · Diferencia '+money(r.diff)+' · desglose normalizado al precio'],['Cedular',custom?'Simulación manual de '+d.rate+'% sobre '+d.base+'% de la base local':rule.rate?rule.rate+'% sobre la base estatal':'Sin cedular identificado'],['Casa habitación',d.kind===3?'700,000 UDIS × '+d.udi+' = '+money(d.udi*700000):'No aplica'],['Costo',['Comprobado','Obra al 80% del avalúo','Mínimo del 10%'][d.method]+' · piso individual 10% antes de mejoras'],['Actualización',r.method+(d.annex?' · Por intervalo de antigüedad, sin INPC adicional.':' · INPC final '+r.end+' / origen. Mínimo 1, '+(d.truncate?'truncado':'redondeado')+' a 4 decimales.')]])
 add('Anexo 1 · Actualización y depreciación',['Concepto','Fecha','Original','% usado','Años','Dep. %','Factor','Actualizado'],r.log.map(l=>[l.label,l.date,l.amount,l.ratio*100,l.y,l.dep,l.factor,l.value]))
 add(d.annex?r.method:'INPC · Base segunda quincena de julio 2018 = 100',['Concepto','Origen',d.annex?'Método':'Índice inicial','Final',d.annex?'Factor':'Índice final','% terreno'],r.log.map(l=>[l.label+(l.owner?' · '+l.owner:''),...(d.annex?[l.date,'Tabla',d.sale,l.factor]:l.active?[l.start,+l.from,l.end,+l.to]:[l.update?'Sin periodo':'Omitido','—','—','—']),l.weight===undefined?l.label==='Terreno'?100:0:round(l.weight*100)]))
 pair('Procedimiento',[['Actualización','Original × proporción utilizada × (1 - depreciación) × factor. Obra y mejoras pierden 3% por año completo, máximo 80%.'],['Prorrateo','Por titular y rubro se resta del ingreso gravado la parte deducible del costo y gastos. Deducciones directas al titular identificado. El cedular pagado sin identificación se distribuye por precio de venta, aplicando la proporción gravada una vez.'],['Provisional','Art. 126. Dividir la ganancia entre 1 a 20 años y multiplicar el impuesto de tarifa por esos años. Con fechas diferentes se suman las bases anuales y se aplica la tarifa una vez. El cociente se aplica a cada base y se multiplica por sus años (RLISR 200).']])
 pair('Normativa estatal 2026 · '+d.state,[['Fundamento',rule.law],['Base',rule.base],['Exenciones',rule.exempt],['Alcance',rule.note],...(sl?[['Valor aplicable','Avalúo '+money(d.appraisal)+' · Mayor valor '+money(value)+' · Umbral estricto de 6,447 × '+money(uma)+' = '+money(limit)]]:[]),...(ch?[['Estímulo',(d.paid2026?'Pago 2026 confirmado':'Sin confirmar pago 2026')+' · Reducción del '+discount+'%']]:[]),['Resultado','Base de '+money(t.localBase*d.base/100)+' · Impuesto antes de estímulo '+money(t.gross)+' · Causado '+money(t.local)]])
 const split=p=>[p.name||'Total',p.isrDue,p.paid,p.due,p.balance]
 add('Distribución del ISR y saldo · MXN',['Titular',r.rows.every(p=>p.isrDue===p.sat)?'ISR neto al SAT':'ISR pendiente','Cedular pagado','Cedular pendiente','Saldo neto'],[...r.rows.map(split),split(t)])
 pair('Criterios de entero',[['Art. 127','El menor entre el 5% de la ganancia y el provisional se entera a la entidad y se acredita dentro del ISR. El resto se paga al SAT.'],['Art. 20 CFF','Cifras determinadas en centavos. Si se entera por separado por titular y destino, se ajusta al peso inferior hasta 50 centavos y al superior desde 51. Confirmar agrupación y formatos.'],['ISR antes de pagos','Art. 127 '+money(t.statePayment)+' y SAT '+money(t.satPayment)+' con el supuesto anterior. No se ajusta el impuesto local por este criterio.']])
 r.rows.forEach((p,i)=>{
 const a=p.parts,both=f=>a.map(f),data=[
 ['Participación %',...both(x=>100*x.share)],['Ingreso',...both(x=>x.income)],['Exento',...both(x=>x.income*(1-p.portion))],['Ingreso gravado',...both(x=>x.taxable)],['Adquisición actualizada',...both(x=>x.acquisition)],['Ajuste mínimo 10%',...both(x=>p.floor*x.priceShare)],['Mejoras',...both(x=>x.improvement)],['Gastos',...both(x=>x.fee)],['Proporción deducible',...both(()=>p.deductRatio)],['Neto antes de cedular',...both(x=>x.net)],['Cedular determinado',...both(x=>x.local)],['Cedular deducible',...both(x=>x.deduction)],['Resultado del rubro',...both(x=>x.balance)],['Ganancia para ISR',...both(x=>x.gain)],['Años para dividir',...both(x=>x.n)],['Ganancia acumulada de '+[...new Set(a.map(x=>x.n))].join(' / ')+' años',...both(x=>x.acc)],['ISR provisional',...both(x=>x.isr)]]
 add('Anexo 2.'+(i+1)+' · '+p.name,['Concepto',...both(x=>x.label)],data)
 pair('Tarifa individual · '+p.name,[['Exención',(p.exempt?'Acreditada en captura':'No aplicada')+' · '+money(p.exempt)+' · gravado '+(100*p.portion).toFixed(6)+'%'],['Supuesto estatal',p.localReason],['Base local',rule.rate||custom?money(p.localIncome*p.localPortion)+' de ingreso gravado - '+money(p.localCosts)+' × '+(Math.round(p.localPortion*10000)/10000).toFixed(4)+', mínimo cero = '+money(p.localBase):'No aplica'],['Cedular',money(p.localBase)+' × '+d.base+'% × '+d.rate+'% × '+(100-discount)+'% = '+money(p.local)],['Pago local',money(p.paid)+(p.paid?' el '+p.paymentDate:'')+' · Actualizado o simulado '+money(p.updated)+' × '+p.deductRatio.toFixed(4)+' = '+money(p.deduction)+' deducible'],['Tarifa',money(p.fixed)+' + ('+money(p.baseTariff)+' - '+money(p.low)+') × '+p.pct+'% = '+money(p.tax)],['Precisión','Base de tarifa a centavos. Para fechas distintas se conserva el cociente sin redondeo intermedio.'],['ISR',p.mixed?'RLISR 200 · Cociente '+(p.effective).toFixed(10)+' × ganancia '+money(p.gain)+' = '+money(p.federal):'LISR 126 · Tarifa × '+a[0].n+' = '+money(p.federal)],['Tope del art. 127','Menor entre el 5% de la ganancia ('+money(p.five)+') y el ISR provisional ('+money(p.federal)+') = '+money(p.stateISR)],['ISR neto al SAT',money(p.federal)+' menos art. 127 '+money(p.stateISR)+' = '+money(p.sat)],['Saldo neto',(p.local?'Neto SAT ':'ISR pendiente ')+money(p.isrDue)+' + cedular pendiente '+money(p.due)+' = '+money(p.balance)],['Entero del art. 127',p.confirmed?'Confirmado por '+money(p.confirmed):p.outside?'Verificar por separado '+money(p.outside):p.stateISR?'Incluido en ISR pendiente':'Sin importe'],['Pago por separado','Art. 127 '+money(p.statePayment)+' + SAT '+money(p.satPayment)]])
 })
 add('Anexo 3 · Tarifa aplicada',['Inferior','Superior','Cuota fija','Excedente %'],d.tariff.map(a=>a.map(v=>v===null?'En adelante':+v)))
 const audits=r.audit.filter(a=>a.set)
 if(audits.length)add('Auditoría · presupuesto menos cálculo',['Concepto','Calculado','Notaría','Diferencia','Var. %','Semáforo','Observación'],audits.map(a=>[a.label,a.v,+a.x,a.delta,a.pct===null?'N/D':round(a.pct),a.status,a.hint]))
 else pair('Auditoría',[['Presupuesto','Sin datos para comparar.']])
 pair('Fuentes y referencias',[...rule.links,...sources])
 return blocks
}
export const display=v=>typeof v==='number'?v.toLocaleString('es-MX',{minimumFractionDigits:2,maximumFractionDigits:7}):v
export function pdf(d,r,print=false){
 const doc=new jsPDF({unit:'pt',format:'a4'}),navy='#132d49',green='#00786b'
 const page=()=>{doc.setFillColor(navy).rect(0,0,596,78,'F');doc.setFont('helvetica','bold').setTextColor('#ffffff').setFontSize(18).text('ISR inmobiliario  /  '+(r.simulation?'Simulación':'Estimación provisional'),32,36);doc.setFontSize(10).text(d.state+'    |    '+d.sale+'    |    MXN',32,57)}
 page()
 let y=110
 const blocks=sections(d,r)
 blocks.forEach(({title,head,rows},i)=>{
 if(y>660||i===3||title.startsWith('Anexo 2.')||i===blocks.length-3&&y>440||title.startsWith('Distribución del ISR')&&y>510){doc.addPage();y=110}
 doc.setTextColor(navy).setFontSize(12).setFont('helvetica','bold').text(title,32,y,{maxWidth:530})
 y+=14*(doc.splitTextToSize(title,530).length-1)
 autoTable(doc,{head:[head],body:rows.map(a=>a.map(display)),startY:y+10,margin:{top:96,bottom:54,left:32,right:32},rowPageBreak:'avoid',styles:{fontSize:8.5,cellPadding:5,textColor:navy,overflow:'linebreak',halign:head.length===2?'left':'right'},headStyles:{fillColor:green,textColor:255},columnStyles:{0:{halign:'left',cellWidth:head.length===2?120:'auto'}},didDrawCell:c=>{if(c.section==='body'&&String(c.cell.raw).startsWith('https://'))doc.link(c.cell.x,c.cell.y,c.cell.width,c.cell.height,{url:c.cell.raw})},didParseCell:c=>{if(!i&&c.row.index===rows.length-1)c.cell.styles.fontStyle='bold'}})
 y=doc.lastAutoTable.finalY+27
 })
 const n=doc.getNumberOfPages()
 for(let i=1;i<=n;i++){doc.setPage(i);if(i>1)page();doc.setDrawColor('#cad5dd').line(32,802,563,802);doc.setFont('helvetica','normal').setFontSize(7.4).setTextColor(navy).text(footer,32,820).text(i+' / '+n,563,820,{align:'right'})}
 if(print){doc.autoPrint();window.open(doc.output('bloburl'),'_blank')}else doc.save('ISR-inmobiliario.pdf')
}
export async function excel(d,r){
 const book=new ExcelJS.Workbook()
 const blocks=sections(d,r)
 for(const [name,list] of [['Resumen',blocks.slice(0,2)],['Operación',blocks.slice(2,6)],['Memoria',blocks.slice(6,-3)],['Tarifa',[blocks.at(-3)]],['Auditoría',[blocks.at(-2)]],['Fuentes',[blocks.at(-1)]],['Entidades',Object.values(catalog).map(a=>({title:a.state+' · '+(a.rate?a.rate+'%':'Sin cedular identificado'),head:['Concepto','Detalle'],rows:[['Fundamento',a.law],['Base',a.base],['Exenciones',a.exempt],['Criterio',a.note],...a.links]}))]]){
 const s=book.addWorksheet(name,{views:[{showGridLines:false,state:'frozen',ySplit:2}],pageSetup:{orientation:'landscape',fitToPage:true,fitToWidth:1,fitToHeight:0}})
 s.headerFooter.oddFooter='&L&8'+footer
 const cols=Math.max(4,...list.map(b=>b.head.length))
 for(let i=1;i<=cols;i++)s.getColumn(i).width=i===1?34:i===7&&name==='Auditoría'?38:24
 for(const b of list){
 const put=(values,style)=>{
 const a=s.addRow(values);a.height=style?32:Math.max(26,...values.map((v,i)=>Math.ceil(String(v).length/(i===0?27:values.length===2?50:19))*18+8))
 if(values.length<cols&&(values.length===1||typeof values.at(-1)==='string'&&values.length===2))s.mergeCells(a.number,values.length,a.number,cols)
 a.eachCell((c,i)=>{c.alignment={wrapText:true,vertical:'middle'};c.font={name:'Calibri',size:11,bold:!!style,color:{argb:style?'FFFFFFFF':'FF16324D'}};c.fill={type:'pattern',pattern:'solid',fgColor:{argb:style|| (a.number%2?'FFEFF5F8':'FFFFFFFF')}};if(typeof c.value==='number')c.numFmt='#,##0.00#####'})
 return a}
 put([b.title],'FF132D49');put(b.head,'FF00786B')
 b.rows.forEach((values,i)=>{
 const a=put(values),n=a.number
 if((name==='Fuentes'||name==='Entidades')&&String(values[1]).startsWith('https://')){
   a.getCell(2).value={text:values[1],hyperlink:values[1]}
   a.getCell(2).font={name:'Calibri',size:10,color:{argb:'FF006E72'},underline:true}
 }
 const formula=(col,f)=>{a.getCell(col).value={formula:f,result:values[col-1]}}
 if(b===blocks[0]){
 if(i===r.rows.length){for(let j=2;j<=6;j++){let k='ABCDEF'[j-1];formula(j,'SUM('+k+'3:'+k+(n-1)+')')}}else {formula(4,'MAX(0,ROUND(B'+n+'-C'+n+',2))');formula(6,'ROUND(IF(E'+n+'>0,D'+n+'+E'+n+',B'+n+'),2)')}
 }
 if(name==='Memoria'&&b.title.startsWith('Anexo 2.')){
 for(let j=2;j<=values.length;j++){
   const cell=offset=>'ABCD'[j-1]+(n-offset)
   if(i===3)formula(j,cell(2)+'-'+cell(1))
   if(i===9)formula(j,cell(6)+'-SUM('+cell(5)+':'+cell(2)+')*'+cell(1))
   if(i===12)formula(j,cell(3)+'-'+cell(1))
   if(i===15)formula(j,cell(2)+'/'+cell(1))
 }
 }
 if(b.title.startsWith('Distribución del ISR')){
 if(i===r.rows.length){
 for(let j=2;j<=5;j++){const col='ABCDE'[j-1];formula(j,'ROUND(SUM('+col+(n-i)+':'+col+(n-1)+'),2)')}
 }else{
 const ref="'ISR federal'!",k=i+2
 formula(2,'IF(Resumen!E'+(i+3)+'>0,Resumen!D'+(i+3)+',Resumen!B'+(i+3)+(r.rows[i].confirmed?'-Resumen!C'+(i+3):'')+')')
 formula(3,ref+'R'+k)
 formula(4,'ROUND('+ref+'Q'+k+'-C'+n+',2)')
 formula(5,'ROUND(B'+n+'+D'+n+',2)')
 }
 }
 if(b===blocks[3]){
 const l=r.log[i]
 if(l.dep||l.label==='Construcción'||l.label==='Mejora')formula(6,'MIN(80,E'+n+'*3)')
 if(l.active&&!d.annex){
 const m=blocks[3].rows.length+n+3
 formula(7,(d.truncate?'TRUNC':'ROUND')+'(MAX(1,E'+m+'/C'+m+'),4)')
 }
 formula(8,'ROUND(C'+n+'*D'+n+'/100*(1-F'+n+'/100)*G'+n+',2)')
 }
 if(name==='Auditoría'&&values.length>2)formula(4,'ROUND(C'+n+'-B'+n+',6)')
 })
 s.addRow([])
 }
 }
 addFederalSheet(book,r)
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([await book.xlsx.writeBuffer()]));a.download='ISR-inmobiliario.xlsx';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}

// Una fila por titular. La tarifa es progresiva y se aplica una sola vez.
function addFederalSheet(book,r){
 const s=book.addWorksheet('ISR federal',{views:[{showGridLines:false,state:'frozen',ySplit:1,xSplit:1}],pageSetup:{orientation:'landscape',fitToWidth:1,fitToPage:true,fitToHeight:0}})
 s.headerFooter.oddFooter='&L&8'+footer
 const head=['Titular','Ganancia terreno','Años T','Ganancia obra','Años C','Base acumulada','Base tarifa','Límite inferior','Cuota fija','Tasa %','Impuesto tarifa','Fechas distintas','Cociente','ISR provisional','Art. 127','SAT','Cedular causado','Cedular pagado','Deducción ISR','Saldo neto']
 s.addRow(head)
 head.forEach((_,i)=>s.getColumn(i+1).width=i?18:30)
 let start=0
 const mem=book.getWorksheet('Memoria')
 const anchors=[]
 mem.eachRow(row=>{if(String(row.getCell(1).value).startsWith('Anexo 2.'))anchors.push(row.number)})
 r.rows.forEach((p,i)=>{
 const n=i+2,[t,c]=p.parts
 start=anchors[i]+2
 const vals=[p.name,t.gain,t.n,c?.gain??0,c?.n??1,p.acc,p.baseTariff,p.low,p.fixed,p.pct,p.tax,p.mixed?'Sí':'No',p.effective,p.federal,p.stateISR,p.sat,p.local,p.paid,p.deduction,p.balance]
 const row=s.addRow(vals)
 const formula=(col,f)=>{row.getCell(col).value={formula:f,result:vals[col-1]}}
 const address=(col,offset)=>'Memoria!'+col+(start+offset)
 formula(2,address('B',13));formula(3,address('B',14))
 if(c){formula(4,address('C',13));formula(5,address('C',14))}
 formula(6,'B'+n+'/C'+n+'+D'+n+'/E'+n)
 formula(7,'ROUND(F'+n+',2)')
 for(const [j,col] of [[8,1],[9,3],[10,4]])formula(j,'IF(G'+n+'<0.01,0,VLOOKUP(G'+n+',Tarifa!$A$3:$D$13,'+col+',TRUE))')
 formula(11,'I'+n+'+MAX(0,G'+n+'-H'+n+')*J'+n+'/100')
 formula(13,'IF(F'+n+'>0,K'+n+'/F'+n+',0)')
 formula(14,'ROUND(IF(L'+n+'="Sí",M'+n+'*(B'+n+'+D'+n+'),K'+n+'*C'+n+'),2)')
 formula(15,'MIN(N'+n+',ROUND((B'+n+'+D'+n+')*5%,2))')
 formula(16,'MAX(0,ROUND(N'+n+'-O'+n+',2))')
 for(const [j,offset] of [[17,10],[19,11]])formula(j,'ROUND(SUM('+address('B',offset)+':'+address(c?'C':'B',offset)+'),2)')
 formula(20,'ROUND(Resumen!F'+(i+3)+'-R'+n+(p.confirmed?'-IF(Q'+n+'=0,O'+n+',0)':'')+',2)')
 const sum=book.getWorksheet('Resumen').getRow(i+3)
 sum.getCell(2).value={formula:"'ISR federal'!N"+n,result:p.federal}
 sum.getCell(3).value={formula:"'ISR federal'!O"+n,result:p.stateISR}
 sum.getCell(5).value={formula:"'ISR federal'!Q"+n,result:p.local}
 })
 s.eachRow((row,i)=>{
 row.height=i===1?42:34
 row.eachCell((cell,j)=>{
 cell.font={name:'Calibri',size:11,bold:i===1||j===14,color:{argb:i===1?'FFFFFFFF':'FF132D49'}}
 cell.fill={type:'pattern',pattern:'solid',fgColor:{argb:i===1?'FF00786B':i%2?'FFEFF5F8':'FFFFFFFF'}}
 cell.alignment={vertical:'middle',wrapText:true}
 if(i>1&&j>1)cell.numFmt=j===13?'0.00000000%':[3,5].includes(j)?'0':'#,##0.00'
 })
 })
}
