import React,{useEffect,useState} from 'react'
import {Users,LockKeyhole} from 'lucide-react'
const url=REGISTRO_URL
const key='calcisr.access.soc.v1'
async function send(payload){
 const response=await fetch(url,{method:'POST',body:JSON.stringify(payload),credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(25000)})
 const data=await response.json()
 if(!response.ok||data.ok!==true||!Number.isSafeInteger(data.visits))throw Error()
 return data.visits
}
export function useRegistro(){
 const [open,setOpen]=useState(()=>{try{return !url||localStorage.getItem(key)==='ok'}catch{return !url}})
 const [count,show]=useState('…')
 useEffect(()=>{
 if(!url)return
 send({action:'visit'}).then(v=>show(v.toLocaleString('es-MX'))).catch(()=>show('N/D'))
 function sync(e){if(e.key===key&&e.newValue==='ok')setOpen(true)}
 window.addEventListener('storage',sync)
 return ()=>window.removeEventListener('storage',sync)
 },[])
 return {open,counter:url?<small className="flex items-center gap-1" title="Cargas de página"><Users size={15}/> {count} visitas</small>:null,unlock:()=>{try{localStorage.setItem(key,'ok')}catch{}setOpen(true)}}
}
export function Registro({unlock}){
 const [error,fail]=useState(''),[busy,setBusy]=useState(false)
 async function submit(e){
 e.preventDefault()
 if(busy)return
 const f=new FormData(e.currentTarget),name=f.get('name').trim().replace(/\s+/g,' '),phone=f.get('phone'),email=f.get('email').trim().toLowerCase()
 if(!/^[\p{L}][\p{L}\p{M} .’'-]{1,99}$/u.test(name))return fail('Escribe tu nombre con al menos dos caracteres.')
 if(!/^[0-9]{10}$/.test(phone))return fail('Escribe los 10 dígitos del teléfono sin espacios.')
 if(!/^[a-z0-9_][a-z0-9._%+-]*@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,63}$/i.test(email)||/\.\.|\.@|@-|-[.]|[.]-/.test(email))return fail('Revisa el correo, incluido el dominio.')
 setBusy(true);fail('')
 try{await send({action:'register',name,phone,email,accept:f.has('accept')});unlock()}
 catch{fail('No pudimos confirmar tu registro. Conservamos la captura en pantalla para que puedas reintentar.');setBusy(false)}
 }
 return <section className="max-w-xl mx-auto"><div className="flex gap-2 items-center text-teal-700"><LockKeyhole size={18}/> Registro único</div>
 <h2 className="mt-4">Consulta tus resultados</h2>
 <p>Guardaremos tu acceso en este navegador. Puedes hacer más cálculos sin volver a registrarte mientras conserves los datos del sitio.</p>
 <form className="space-y-4 mt-5" onSubmit={submit}>
 <label>Nombre<div className="control"><input required name="name" autoComplete="name" maxLength={100} placeholder="Nombre y apellidos"/></div></label>
 <label>Teléfono de 10 dígitos<div className="control"><input required name="phone" type="tel" autoComplete="tel-national" pattern="[0-9]{10}" inputMode="numeric" placeholder="10 dígitos sin espacios"/></div></label>
 <label>Correo electrónico<div className="control"><input required type="email" name="email" autoComplete="email" maxLength={254} placeholder="nombre@ejemplo.com"/></div></label>
 <p>Tu nombre, teléfono y correo se guardarán en un registro privado de Google Drive para gestionar el acceso. Tus cálculos y documentos fiscales permanecen en este dispositivo.</p>
 <label><input type="checkbox" required name="accept"/> Acepto el registro de mis datos conforme al <a className="underline text-teal-700" href="https://socasesores.com/aviso-de-privacidad" target="_blank" rel="noreferrer">aviso de privacidad de SINERGIA SOC</a>.</label>
 {error&&<p role="alert" className="text-red-700">{error}</p>}
 <button disabled={busy} className="primary w-full justify-center">{busy?'Registrando…':'Ver resultados'}</button></form></section>
}
