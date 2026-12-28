{
const $=i=>document.getElementById(i),{importe,suma,patente,leerSuats,leerTexto}=Lectura,CLAVE="consultas-auto";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const plata=n=>"$ "+(+n||0).toLocaleString("es-AR",{minimumFractionDigits:2,maximumFractionDigits:2});
const enCampo=n=>n?(+n).toLocaleString("es-AR",{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2}):"";
const ESTADO={"":"Sin consultar",sin:"Sin deuda",con:"Tiene deuda"};
const INFO=["Radicación (DNRPA)","Estimador de costos (DNRPA)"]; // no son deuda
const TASA="Tasa municipal (Rentas Córdoba)";
const vacio=()=>({dominio:"",prov:"",registro:"",tipoV:"",modelo:"",fiscal:0,r:{}});
let S=vacio();try{S={...S,...JSON.parse(localStorage.getItem(CLAVE))}}catch{}
// Enlace desde otra web: ?dominio=AB123CD abre ese auto.
const pedido=patente(new URLSearchParams(location.search).get("dominio")||"").slice(0,9);if(pedido&&pedido!==S.dominio)S={...vacio(),dominio:pedido};
const guardar=()=>{try{localStorage.setItem(CLAVE,JSON.stringify(S))}catch{}};
const filas=()=>{const l=consultasDe(S.prov,S.registro);if(!S.prov||S.prov==="Córdoba"){const i=l.findIndex(x=>x[0]==="Rentas Córdoba");
 l[i]=["Rentas Córdoba","Impuesto provincial. Sin usuario.",l[i][2]];l.splice(i+1,0,[TASA,"Es el paso siguiente de la misma página.",l[i][2]])}return l};
const deudas=()=>filas().map(x=>x[0]).filter(n=>!INFO.includes(n));
function lista(){$("cons").innerHTML=filas().map(([n,d,u],i)=>{const r=S.r[n]||{},a=`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}<small>${esc(d)}</small></a>`;
 return`<li>${a}${INFO.includes(n)?"":`<select id="e${i}" data-n="${esc(n)}" aria-label="Resultado de ${esc(n)}">${Object.entries(ESTADO).map(([k,t])=>`<option value="${k}"${k===(r.e||"")?" selected":""}>${t}</option>`).join("")}</select><input id="i${i}" data-n="${esc(n)}" data-plata inputmode="decimal" aria-label="Importe de ${esc(n)}" placeholder="Importe" value="${enCampo(r.i)}"${r.e==="con"?"":" disabled"}>`}</li>`}).join("")}
// La misma deuda municipal puede figurar en Rentas y en la Municipalidad: va la más alta, sin sumarlas.
const MUNI="Municipalidad de Córdoba",debe=n=>S.r[n]?.e==="con"?S.r[n].i||0:0,dosMuni=()=>debe(TASA)&&debe(MUNI)&&deudas().includes(TASA);
const total=()=>suma(deudas().map(debe))-(dosMuni()?Math.min(debe(TASA),debe(MUNI)):0);
function resumen(){$("tit").textContent=S.dominio||"Sin patente";const d=deudas(),con=d.filter(n=>S.r[n]?.e==="con"),falta=d.filter(n=>!S.r[n]?.e),sinImp=con.filter(n=>!S.r[n].i);
 $("res").innerHTML=d.filter(n=>S.r[n]?.e).map(n=>`<div><dt>${esc(n)}</dt><dd>${S.r[n].e==="con"?plata(S.r[n].i):"Sin deuda"}</dd></div>`).join("")+`<div class="total"><dt>${falta.length||sinImp.length?"Deuda encontrada hasta ahora":"Deuda total"}</dt><dd>${plata(total())}</dd></div>`;
 const t=[];if(falta.length)t.push("Falta consultar: "+falta.join(", ")+".");if(sinImp.length)t.push("Falta el importe: "+sinImp.join(", ")+".");if(dosMuni())t.push("La tasa municipal puede figurar en las dos páginas: sumé solo la más alta.");if(con.filter(n=>/^(Multas|SUATS)/.test(n)).length>1)t.push("Hay multas en más de una página y pueden ser las mismas actas: comparalas antes de cobrar.");$("faltan").hidden=!t.length;$("faltan").textContent=t.join(" ")}
// Costo anual de la patente: informativo, no es deuda y no entra en el resumen.
function costo(){const[t,u]=Patente.base(S.prov);$("base").textContent=t;$("base").href=u;$("costo").innerHTML=Patente.html({prov:S.prov,valor:S.fiscal,modelo:S.modelo,tipo:S.tipoV})}
function campos(){for(const k of["tipoV","modelo"])$(k).value=S[k];$("fiscal").value=enCampo(S.fiscal);costo()}
function todo(){for(const k of["dominio","prov","registro"])$(k).value=S[k];campos();lista();resumen()}
let tA;const aviso=t=>{$("aviso").textContent=t;clearTimeout(tA);tA=setTimeout(()=>$("aviso").textContent="",6000)};
const mostrar=(t,av=[])=>{$("leido").hidden=false;$("leido").innerHTML=`<b>${esc(t)}</b><ul>${av.map(a=>`<li>${esc(a)}</li>`).join("")}</ul>`};
$("dominio").oninput=e=>{const d=patente(e.target.value);if(d!==S.dominio){if(Object.keys(S.r).length){S.r={};$("leido").hidden=true;lista()}if(S.dominio.length>5&&(S.modelo||S.fiscal)){Object.assign(S,{tipoV:"",modelo:"",fiscal:0});campos()}}S.dominio=d;resumen();guardar()};
$("prov").onchange=e=>{S.prov=e.target.value;costo();lista();resumen();guardar()};$("registro").oninput=e=>{S.registro=e.target.value;lista();resumen();guardar()};
$("cons").addEventListener("input",e=>{const n=e.target.dataset.n,r=S.r[n]=S.r[n]||{e:"",i:0};if(e.target.tagName==="SELECT"){r.e=e.target.value;if(r.e!=="con")r.i=0;const id=e.target.id;lista();$(id).focus()}else r.i=importe(e.target.value);resumen();guardar()});
for(const k of["tipoV","modelo","fiscal"])$(k).oninput=e=>{S[k]=k==="fiscal"?importe(e.target.value):e.target.value;costo();guardar()};$("fiscal").onchange=e=>{e.target.value=enCampo(S.fiscal)};
for(const i of["cons","base"])$(i).addEventListener("click",e=>{if(e.target.closest("a")&&S.dominio)navigator.clipboard?.writeText(S.dominio).then(()=>aviso("Patente "+S.dominio+" copiada"),()=>{})});
const otra=l=>S.dominio&&l.length&&!l.includes(S.dominio);
$("pega").onpaste=e=>{e.preventDefault();const r=leerTexto(e.clipboardData.getData("text"));
 if(!r)return mostrar("No reconozco ese texto.",["Leo Rentas Córdoba y la Municipalidad de Córdoba. Lo demás se marca a mano en la lista."]);
 if(otra(r.dominios))return mostrar(`Ese resultado es de ${r.dominios.join(", ")} y acá estás con ${S.dominio}.`,["No cargué nada."]);
 if(!S.dominio&&r.dominios.length===1)S.dominio=r.dominios[0];
 if(S.prov&&S.prov!=="Córdoba")return mostrar(`Ese resultado es de Córdoba y el auto figura radicado en ${S.prov}.`,["Cambiá la provincia y volvé a pegarlo."]);
 S.r[r.fuente==="Rentas Córdoba (tasa municipal)"?TASA:r.fuente]={e:r.estado,i:r.total};todo();guardar();mostrar(`${r.fuente}: ${r.total?plata(r.total):"sin deuda vencida"}${r.periodos?" ("+r.periodos+")":""}.`,r.avisos)};
const cargar=src=>new Promise((ok,mal)=>{const s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=()=>mal(Error(src));document.head.append(s)});
async function traer(f){if(!f)return;mostrar("Leyendo "+f.name+"…");let r;
 try{if(!window.pdfjsLib){await cargar("../posicion-venta/vendor/pdf.min.js");await cargar("../posicion-venta/vendor/pdf.worker.min.js")}
  const d=await pdfjsLib.getDocument({data:await f.arrayBuffer(),isEvalSupported:false}).promise;let t="";for(let n=1;n<=Math.min(d.numPages,15);n++)t+=(await(await d.getPage(n)).getTextContent()).items.map(i=>i.str).join(" ")+"\n";r=leerSuats(t)}
 catch(e){console.error(e);return mostrar("No pude abrir ese PDF.")}
 if(!r)return mostrar("Ese PDF no es un informe de infracciones que reconozca.");
 if(otra([r.dominio]))return mostrar(`Ese informe es de ${r.dominio} y acá estás con ${S.dominio}.`,["No cargué nada."]);
 S.dominio=r.dominio;S.r["SUATS para agencias"]={e:r.estado,i:r.total};const av=[...r.avisos];
 if(r.fecha){const h=new Date,dias=Math.round((new Date(h.getFullYear(),h.getMonth(),h.getDate(),12)-new Date(r.fecha+"T12:00"))/864e5);if(dias>30)av.unshift(`El informe tiene ${dias} días. Conviene pedir uno nuevo.`)}
 todo();guardar();mostrar(r.estado==="sin"?`${r.dominio}: sin multas en las jurisdicciones consultadas.`:`${r.dominio}: multas por ${plata(r.total)}.`,[...av,...r.multas.map(m=>`${m.l}: ${plata(m.i)}${m.f?" ("+m.f+")":""}`)])}
$("pdf").onchange=e=>{const f=e.target.files[0];e.target.value="";traer(f)};
addEventListener("dragover",e=>{if([...e.dataTransfer.types].includes("Files"))e.preventDefault()});
addEventListener("drop",e=>{if(e.dataTransfer.files.length){e.preventDefault();traer(e.dataTransfer.files[0])}});
$("copiar").onclick=async()=>{const d=deudas(),con=d.filter(n=>S.r[n]?.e==="con"),l=[`*Consultas ${S.dominio}*`,...d.map(n=>`${n}: ${S.r[n]?.e==="con"?(S.r[n].i?plata(S.r[n].i):"tiene deuda, falta el importe"):ESTADO[S.r[n]?.e||""].toLowerCase()}`),"",`*Deuda encontrada: ${plata(total())}*`];
 try{await navigator.clipboard.writeText(l.join("\n"));aviso("Resumen copiado.")}catch{aviso("El navegador no dejó copiar.")}};
$("nuevo").onclick=()=>{S=vacio();$("leido").hidden=true;todo();guardar();$("dominio").focus()};
$("prov").innerHTML='<option value="">Elegir</option>'+PROVINCIAS.map(p=>`<option>${p}</option>`).join("");todo();
}
