import {build} from 'esbuild'
import fs from 'node:fs'
import postcss from 'postcss'
import tailwind from 'tailwindcss'
const css=(await postcss([tailwind({content:['./app.jsx']})]).process(fs.readFileSync('style.css','utf8'),{from:'style.css'})).css
const font=fs.readFileSync('node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2').toString('base64')
const result=await build({entryPoints:['app.jsx'],bundle:true,minify:true,write:false,define:{REGISTRO_URL:JSON.stringify(process.env.REGISTRO_URL??'https://script.google.com/macros/s/AKfycbzicEutxTnM7Wtona9k2VpTs-ML27NQq1Z-5NqBgbF9Q8HoKjNOYZyWmW63JvsRWATn/exec'),'process.env.NODE_ENV':'"production"'},plugins:[{name:'worker',setup(b){b.onLoad({filter:/pdf\.worker\.min\.mjs$/},args=>({contents:fs.readFileSync(args.path,'utf8'),loader:'text'}))}}]})
fs.writeFileSync('index.html',`<!doctype html><html lang="es-MX"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ISR inmobiliario · Calculadora fiscal</title><style>@font-face{font-family:Inter;src:url(data:font/woff2;base64,${font})} ${css}</style><body><div id="root"></div><script>${result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')}</script></body></html>`)
