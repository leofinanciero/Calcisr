import * as pdfjs from 'pdfjs-dist/build/pdf.mjs'
import worker from 'pdfjs-dist/build/pdf.worker.min.mjs'
import {states,equal} from './fiscal.js'
pdfjs.GlobalWorkerOptions.workerSrc=URL.createObjectURL(new Blob([worker],{type:'text/javascript'}))
export async function read(file){
 const doc=await pdfjs.getDocument({data:await file.arrayBuffer(),isEvalSupported:false}).promise
 let text=''
 for(let i=1;i<=doc.numPages;i++){
 const page=await doc.getPage(i),data=await page.getTextContent()
 text+=data.items.map(a=>a.str+(a.hasEOL?'\n':' ')).join('')+'\n'
 }
 await doc.destroy()
 return parse(text)
}
export function parse(text){
 const clean=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
 const s=clean(text),v={text,state:[...states].sort((a,b)=>b.length-a.length).find(a=>s.includes(clean(a)))||''}
 for(const [k,label] of Object.entries({total:'precio (?:total )?de venta|precio total|valor de enajenacion',t:'valor (?:del? )?terreno|terreno',c:'valor (?:de (?:la )?)?construccion|construccion',tc:'costo (?:del? )?terreno',cc:'costo (?:de )?construccion',0:'costos? actualizados?',1:'deducciones|gastos deducibles',2:'ganancia gravable',3:'isr (?:federal|provisional)',4:'(?:impuesto )?cedular(?: estatal)?'})){
 let m=s.match(new RegExp('(?:'+label+')\\s*(?:mxn)?[ :$-]*([0-9,]+(?:\\.\\d+)?)','i'))
 if(m)v[k]=Number(m[1].replaceAll(',',''))
 }
 for(const [k,l] of Object.entries({sale:'venta|enajenacion',td:'adquisicion|compra',cd:'terminacion|construccion'})){
 const m=s.match(new RegExp('(?:fecha (?:de )?)?(?:'+l+')[ :]*(\\d{1,4})[/-](\\d{1,2})[/-](\\d{1,4})'))
 if(m)v[k]=(m[1].length===4?m.slice(1):m.slice(1).reverse()).map(x=>x.padStart(2,'0')).join('-')
 }
 const names=[...text.matchAll(/(?:copropietario|participante|vendedor)\s*\d*\s*:\s*([^\n\d%]+)/gi)].map(m=>m[1].trim()).slice(0,12)
 const n=names.length||Number(s.match(/(?:participantes|copropietarios)\s*:\s*(\d+)/)?.[1])
 v.people=n&&n<=12?equal(n).map((p,i)=>({...p,name:names[i]||p.name})):[]
 return v
}
