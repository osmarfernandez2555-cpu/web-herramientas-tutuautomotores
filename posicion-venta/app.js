{
const $=i=>document.getElementById(i),{importe,suma,patente,leerSuats,leerTexto}=Lectura;
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const plata=n=>"$ "+(+n||0).toLocaleString("es-AR",{minimumFractionDigits:2,maximumFractionDigits:2});
const enCampo=n=>n?(+n).toLocaleString("es-AR",{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2}):"";
const hoy=()=>{const d=new Date;return[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")};
const disco={leer(k,x){try{return JSON.parse(localStorage.getItem("posventa-"+k))??x}catch{return x}},guardar(k,v){try{localStorage.setItem("posventa-"+k,JSON.stringify(v));return true}catch{return false}}};

/* Valores de los últimos informes de Tutu (diciembre 2026). Se cambian en "Valores habituales". */
const VAL={dom:["Informe de dominio",20000],mul:["Informe de multas",20000],f08:["Formulario 08",80000],ver:["Verificación policial",150000],adm:["Gastos administrativos",50000],min:["Mínimo de posición venta",300000]};
let vals={...Object.fromEntries(Object.entries(VAL).map(([k,v])=>[k,v[1]])),...disco.leer("valores",{})};

const PROVS="Córdoba|Buenos Aires|CABA|Catamarca|Chaco|Chubut|Corrientes|Entre Ríos|Formosa|Jujuy|La Pampa|La Rioja|Mendoza|Misiones|Neuquén|Río Negro|Salta|San Juan|San Luis|Santa Cruz|Santa Fe|Santiago del Estero|Tierra del Fuego|Tucumán".split("|");
const ENTREGA={"":"A traer",si:"Ya lo dejó",no:"No posee"};
const DEUDA={"":"Sin consultar",sin:"No registra deuda",ex:"Exento",con:"Tiene deuda"};

const nuevo=(tipo="CONSIGNACION")=>({id:"p"+Date.now().toString(36),tipo,dominio:"",auto:"",cliente:"",tel:"",operacion:"",fecha:hoy(),prov:"",registro:"",sumarInf:tipo==="CONSIGNACION",valor:0,mEstado:"",nota:"PRECIOS SUJETOS A MODIFICACIÓN.",
 inf:[{n:"INFORME DE DOMINIO",f:"",o:"",i:vals.dom},{n:"INFORME DE MULTAS",f:"",o:"",i:vals.mul}],
 doc:[{n:"FORMULARIO 08",libre:1,f:"F08 + FIRMA",o:"",i:vals.f08},{n:"VERIFICACION POLICIAL",libre:1,f:"GESTIONA TUTU AUTOMOTORES",o:"F-12 + TASAS + CONTRATACION DE SERVICIO.",i:vals.ver},
  ...["TITULO DEL AUTOMOTOR","TARJETA VERDE","TARJETAS AUTORIZADOS","MANUAL","2DA LLAVE","TUERCA ANTIRROBO"].map(n=>({n,e:"",o:"",i:0})),
  {n:"ART 25",libre:1,f:"",o:"",i:0},{n:"GASTOS ADMINISTRATIVOS",libre:1,f:"",o:"",i:vals.adm}],
 pat:[["muni","MUNICIPALIDAD"],["rentas","RENTAS (PROVINCIA)"],["proc","PROCURACION"]].map(([id,n])=>({id,n,f:"",e:"",o:"",i:0})),
 mul:[]});
function deMuestra(){const s=nuevo();Object.assign(s,{ej:1,dominio:"AB123CD",auto:"FIAT CRONOS DRIVE 1.3 2022",cliente:"JUAN PEREZ",tel:"351 555-0100",prov:"Córdoba",registro:"CORDOBA N° 2",mEstado:"con",valor:15000000});
 s.inf[0].o="SIN NOVEDADES";s.inf[0].f=s.inf[1].f=hoy();s.doc[0].o="JUAN PEREZ";for(const i of[2,3,5])s.doc[i].e="si";s.doc[4].e="no";
 Object.assign(s.pat[0],{e:"con",f:"10/2026 AL 12/2026",i:142350.4});Object.assign(s.pat[1],{e:"sin"});s.pat[2].e="";
 s.mul=[{l:"SANTA FE",f:"14/02/2025",o:"EXCESO DE VELOCIDAD",i:198740}];return s}

let S;
/* ---------- Cuentas ---------- */
function cuentas(s=S){const t=k=>suma(s[k].map(x=>importe(x.i)));
 const inf=t("inf"),doc=t("doc"),pat=suma(s.pat.filter(x=>x.e==="con").map(x=>importe(x.i))),mul=s.mEstado==="con"?t("mul"):0;
 return{inf,doc,pat,mul,deuda:suma([pat,mul]),total:suma([s.sumarInf?inf:0,doc,pat,mul])}}
function pendientes(s=S){const l=[];
 for(const p of s.pat){if(!p.e&&p.id!=="proc")l.push(p.n.toLowerCase()+" sin consultar");if(p.e==="con"&&!importe(p.i))l.push(p.n.toLowerCase()+": falta el importe")}
 if(!s.mEstado)l.push("multas sin consultar");else if(s.mEstado==="con"&&(!s.mul.length||s.mul.some(m=>!importe(m.i))))l.push("multas: falta el importe");
 if(!s.inf[0].f)l.push("informe de dominio sin fecha");
 if(!s.dominio)l.push("dominio");if(!s.cliente)l.push("cliente");return l}

/* ---------- Consultas ---------- */
function consultas(){const p=S.prov,g=q=>"https://www.google.com/search?q="+encodeURIComponent(q),l=[
 ["Radicación (DNRPA)","Dice en qué registro está. Pide un código de la imagen.","https://www.dnrpa.gov.ar/portal_dnrpa/radicacion2.php"],
 ["Estimador de costos (DNRPA)","Costo de la transferencia.","https://sura.jus.gov.ar/siterrss/#!/estimador"],
 ["SUATS para agencias","Multas y patentes adheridas, con el usuario de Tutu.","https://habitualistas.suats.com.ar/"]];
 if(!p||p==="Córdoba")l.push(["Rentas Córdoba","Impuesto provincial y, en el paso siguiente, tasa municipal. Sin usuario.","https://www.rentascordoba.gob.ar/emision/ver-y-pagar/automotor"],
  ["Municipalidad de Córdoba","Cuotas de Córdoba capital. Sin usuario.","https://tributariomuni.cordoba.gob.ar/automotor"],
  ["Multas de Caminera","Por patente, en Rentas Córdoba.","https://www.rentascordoba.gob.ar/emision/ver-y-pagar/caminera"],
  ["Multas de Córdoba capital","Por patente. Sin usuario.","https://tributariomuni.cordoba.gob.ar/multas"]);
 if(p==="Buenos Aires")l.push(["ARBA","Patente de la provincia.","https://www.arba.gov.ar/"],["Multas de Buenos Aires","InfraccionesBA, por patente.","https://infraccionesba.gba.gob.ar/consulta-infraccion"]);
 else if(p==="CABA")l.push(["Patente de CABA","Boletas, saldos y deuda.","https://buenosaires.gob.ar/tramites/patentes-automotores-consulta-de-boletas-saldos-y-deuda"]);
 else if(p==="Santa Fe")l.push(["Patente de Santa Fe","Liquidación de deuda.","https://www.santafe.gov.ar/e-pt-liq-deuda/"]);
 else if(p&&p!=="Córdoba")l.push(["Rentas de "+p,"Busca la página oficial. Entrá solo a la que termina en gob.ar o gov.ar.",g("rentas "+p+" deuda automotor por dominio sitio oficial gob.ar")]);
 if(p&&p!=="Córdoba")l.push(["Municipalidad del titular","Busca la página oficial, si el municipio cobra aparte.",g("municipalidad "+(S.registro||p)+" deuda automotor dominio sitio oficial gob.ar")]);
 l.push(["Multas nacionales (Seguridad Vial)","Por patente, jurisdicciones adheridas. Tiene control de robot.","https://consultainfracciones.seguridadvial.gob.ar/"]);
 $("links").innerHTML=l.map(([a,b,u])=>`<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(a)}<small>${esc(b)}</small></a></li>`).join("")}

/* ---------- Pantalla ---------- */
const op=(o,v)=>Object.entries(o).map(([k,t])=>`<option value="${k}"${k===(v||"")?" selected":""}>${t}</option>`).join("");
function campo(g,i,k,rot,x,extra=""){const id=`${g}-${i}-${k}`;return`<label>${rot}<input id="${id}" data-g="${g}" data-i="${i}" data-c="${k}" value="${esc(k==="i"?enCampo(importe(x[k])):x[k])}"${k==="i"?' data-plata inputmode="decimal" placeholder="0"':""} ${extra}></label>`}
const elegir=(g,i,rot,o,x)=>`<label>${rot}<select id="${g}-${i}-e" data-g="${g}" data-i="${i}" data-c="e">${op(o,x.e)}</select></label>`;
const quita=(g,i,n)=>`<button type="button" class="quitar" data-quita="${g}" data-i="${i}" aria-label="Quitar ${esc(n)}">×</button>`;
function filas(){
 $("inf").innerHTML=S.inf.map((x,i)=>`<div class="fila"><b>${esc(x.n)}</b>${campo("inf",i,"f","Fecha",x,'type="date"')}${i?`<label>Resultado<input value="${{"":"Sin consultar",sin:"SIN NOVEDADES",con:"TIENE MULTAS"}[S.mEstado]}" disabled aria-label="Resultado del informe de multas"></label>`:campo("inf",i,"o","Resultado",x,'placeholder="Sin novedades, prenda…"')}${campo("inf",i,"i","Importe",x)}</div>`).join("");
 $("doc").innerHTML=S.doc.map((x,i)=>`<div class="fila"><b>${esc(x.n)}</b>${x.libre?campo("doc",i,"f","Quién o qué",x):elegir("doc",i,"Estado",ENTREGA,x)}${campo("doc",i,"o","Observaciones",x)}${campo("doc",i,"i","Importe",x)}</div>`).join("");
 $("pat").innerHTML=S.pat.map((x,i)=>`<div class="fila">${x.id?`<b>${esc(x.n)}</b>`:campo("pat",i,"n","Quién cobra",x)}${elegir("pat",i,"Estado",DEUDA,x)}${campo("pat",i,"f","Períodos",x)}${campo("pat",i,"i","Importe",x,x.e==="con"?"":"disabled")}${campo("pat",i,"o","Observaciones",x)}${x.id?"":quita("pat",i,"deuda")}</div>`).join("");
 $("mul").innerHTML=S.mul.map((x,i)=>`<div class="fila">${campo("mul",i,"l","Lugar",x)}${campo("mul",i,"f","Fecha",x)}${campo("mul",i,"o","Motivo",x)}${campo("mul",i,"i","Importe",x)}${quita("mul",i,"multa")}</div>`).join("")}
function resumen(){const c=cuentas(),p=pendientes(),f=(t,v,no)=>`<div${no?' class="no"':""}><dt>${t}</dt><dd>${no||plata(v)}</dd></div>`;
 $("rTit").textContent=[S.dominio,S.auto].filter(Boolean).join(" · ")||"Informe nuevo";
 const sinPat=S.pat.some(x=>!x.e&&x.id!=="proc");
 $("res").innerHTML=(S.sumarInf?f("Informes",c.inf):"")+f("Posición venta",c.doc)+f("Patentes",c.pat,sinPat&&!c.pat?"Sin consultar":"")+f("Multas",c.mul,S.mEstado?"":"Sin consultar")+`<div class="total"><dt>${p.some(x=>/consultar|importe/.test(x))?"Total hasta ahora":"Total a cargo del cliente"}</dt><dd>${plata(c.total)}</dd></div>`;
 const falta=vals.min-c.doc;$("minimo").hidden=!(falta>0);
 if(falta>0)$("minimo").innerHTML=`La posición venta está ${plata(falta)} abajo del mínimo de ${plata(vals.min)}. <button type="button" id="bMin">Sumarlo a gastos administrativos</button>`;
 const v=importe(S.valor);$("neto").hidden=!v;if(v)$("neto").innerHTML=`Le queda al cliente <b>${plata(v-c.total)}</b>`;
 $("faltan").hidden=!p.length;$("faltan").textContent="Falta: "+p.join(", ")+"."}
function tipoVista(){for(const e of document.querySelectorAll(".soloC"))e.hidden=S.tipo!=="CONSIGNACION";for(const e of document.querySelectorAll(".soloR"))e.hidden=S.tipo!=="RECEPCION"}
function todo(){for(const e of document.querySelectorAll("[data-k]")){const k=e.dataset.k;if(e.type==="checkbox")e.checked=!!S[k];else e.value="plata"in e.dataset?enCampo(importe(S[k])):S[k]??""}
 $("tCons").checked=S.tipo==="CONSIGNACION";$("tRec").checked=S.tipo==="RECEPCION";$("ejemplo").hidden=!S.ej;$("leido").hidden=true;tipoVista();consultas();filas();resumen()}
function borrador(){disco.guardar("borrador",S)}
let tA;function aviso(t){$("aviso").textContent=t;clearTimeout(tA);tA=setTimeout(()=>$("aviso").textContent="",6000)}
function preguntar(t,si,fn){$("pregT").textContent=t;$("pregSi").textContent=si;$("pregSi").onclick=()=>{$("dPreg").close();fn()};$("dPreg").showModal()}
function abrir(s){S=s;todo();borrador();scrollTo(0,0)}

document.addEventListener("input",e=>{const t=e.target,d=t.dataset;
 if(d.k){S[d.k]=t.type==="checkbox"?t.checked:"plata"in d?importe(t.value):d.k==="dominio"?patente(t.value):t.value;if(d.k==="prov"||d.k==="registro")consultas();if(d.k==="mEstado"){if(t.value==="con"&&!S.mul.length)S.mul.push({l:"",f:"",o:"",i:0});filas()}}
 else if(d.g){const x=S[d.g][d.i];x[d.c]=d.c==="i"?importe(t.value):t.value;if(d.g==="pat"&&d.c==="e"){filas();$(t.id)?.focus()}}
 else if(t.name==="tipo"){S.tipo=t.value;S.sumarInf=t.value==="CONSIGNACION";$("sumarInf").checked=S.sumarInf;tipoVista()}
 else return;
 resumen();borrador()});
document.addEventListener("change",e=>{if("plata"in e.target.dataset)e.target.value=enCampo(importe(e.target.value))});
document.addEventListener("click",e=>{const b=e.target.closest("button,a");if(!b)return;const d=b.dataset;
 if(d.mas){S[d.mas].push(d.mas==="mul"?{l:"",f:"",o:"",i:0}:{n:"",f:"",e:"con",o:"",i:0});if(d.mas==="mul"){S.mEstado="con";$("mEstado").value="con"}filas();$(`${d.mas}-${S[d.mas].length-1}-${d.mas==="mul"?"l":"n"}`).focus()}
 else if(d.quita)S[d.quita].splice(d.i,1),filas();
 else if(b.id==="bMin"){const g=S.doc.find(x=>x.n==="GASTOS ADMINISTRATIVOS");g.i=suma([importe(g.i),vals.min-cuentas().doc]);filas()}
 else if("cerrar"in d)return b.closest("dialog").close();
 else if(b.closest("#links")){if(S.dominio)navigator.clipboard?.writeText(S.dominio).then(()=>aviso("Patente "+S.dominio+" copiada"),()=>{});return}
 else return;
 resumen();borrador()});

/* ---------- Leer PDF y texto pegado ---------- */
function mostrar(tit,av=[]){$("leido").hidden=false;$("leido").innerHTML=`<b>${esc(tit)}</b><ul>${av.map(a=>`<li>${esc(a)}</li>`).join("")}</ul>`;$("leido").scrollIntoView({block:"nearest"})}
const otra=l=>S.dominio&&l.length&&!l.includes(S.dominio);
const cargar=src=>new Promise((ok,mal)=>{const s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=()=>mal(Error("No se pudo cargar el lector de PDF"));document.head.append(s)});
async function textoPdf(f){if(!window.pdfjsLib){await cargar("vendor/pdf.min.js");await cargar("vendor/pdf.worker.min.js")}
 const doc=await pdfjsLib.getDocument({data:await f.arrayBuffer(),isEvalSupported:false}).promise;let t="";
 for(let n=1;n<=Math.min(doc.numPages,15);n++)t+=(await(await doc.getPage(n)).getTextContent()).items.map(i=>i.str).join(" ")+"\n";return t}
async function traerPdf(f){if(!f)return;mostrar("Leyendo "+f.name+"…");let r;
 try{r=leerSuats(await textoPdf(f))}catch(e){console.error(e);return mostrar("No pude abrir ese PDF.",["Probá descargarlo de nuevo o cargá las multas a mano."])}
 if(!r)return mostrar("Ese PDF no es un informe de infracciones que reconozca.",["Cargá las multas a mano."]);
 if(otra([r.dominio]))return mostrar(`Ese informe es de ${r.dominio} y acá estás con ${S.dominio}.`,["No cargué nada."]);
 S.dominio=r.dominio;S.auto=S.auto||(r.auto||"");S.mEstado=r.estado;S.mul=r.multas;S.inf[1].f=r.fecha||"";
 const av=[...r.avisos];
 if(r.fecha){const dias=Math.round((new Date(hoy()+"T12:00")-new Date(r.fecha+"T12:00"))/864e5);if(dias>30)av.unshift(`El informe tiene ${dias} días. Conviene pedir uno nuevo.`)}
 if(r.titular){if(!S.cliente)S.cliente=r.titular;else if(S.cliente.trim().toUpperCase()!==r.titular.toUpperCase())av.push(`El titular del informe es ${r.titular}, distinto del cliente cargado.`);if(!S.doc[0].o)S.doc[0].o="TITULAR: "+r.titular}
 if(r.noConsultadas?.length){const n="MULTAS SIN CONSULTAR EN: "+r.noConsultadas.join(", ").toUpperCase()+".";if(!S.nota.includes(n))S.nota=(S.nota+"\n"+n).trim()}
 todo();borrador();mostrar(r.estado==="sin"?`${r.dominio}: sin multas en las jurisdicciones consultadas.`:r.estado==="con"?`${r.dominio}: cargué multas por ${plata(r.total)}.`:`${r.dominio}: revisalo a mano.`,av)}
$("pdf").onchange=e=>{const f=e.target.files[0];e.target.value="";traerPdf(f)};
const zona=document.querySelector(".traer");
addEventListener("dragover",e=>{if([...e.dataTransfer.types].includes("Files")){e.preventDefault();zona.classList.add("suelta")}});
addEventListener("dragleave",e=>{if(!e.relatedTarget)zona.classList.remove("suelta")});
addEventListener("drop",e=>{zona.classList.remove("suelta");if(e.dataTransfer.files.length){e.preventDefault();traerPdf(e.dataTransfer.files[0])}});
$("pega").onpaste=e=>{const t=e.clipboardData.getData("text");e.preventDefault();const r=leerTexto(t);
 if(!r)return mostrar("No reconozco ese texto.",["Leo el resultado de Rentas Córdoba y de la Municipalidad de Córdoba. Si la página dice que no hay deuda, marcalo en Deuda de patentes."]);
 if(otra(r.dominios))return mostrar(`Ese resultado es de ${r.dominios.join(", ")} y acá estás con ${S.dominio}.`,["No cargué nada."]);
 if(!S.dominio&&r.dominios.length===1)S.dominio=r.dominios[0];
 // Dos municipios pueden cobrar el mismo auto (el actual y el anterior): cada fuente va en su fila.
 let x=S.pat.find(p=>p.src===r.fuente)||S.pat.find(p=>p.id===r.fila&&(!p.e||p.e!=="con"));
 if(!x)S.pat.push(x={n:r.fuente.toUpperCase(),f:"",e:"",o:"",i:0});
 Object.assign(x,{src:r.fuente,e:r.estado,i:r.total,f:r.periodos,o:"CONSULTADO "+hoy().split("-").reverse().join("/")});
 todo();borrador();mostrar(`${r.fuente}: ${r.total?plata(r.total):"sin deuda vencida"}${r.periodos?" ("+r.periodos+")":""}.`,r.avisos)};

/* ---------- Guardar, PDF y WhatsApp ---------- */
const clon=x=>JSON.parse(JSON.stringify(x));
$("bGuardar").onclick=()=>{if(!S.dominio)return aviso("Poné el dominio para guardarlo.");const l=disco.leer("lista",[]).filter(x=>x.id!==S.id);l.unshift({...clon(S),t:Date.now()});aviso(disco.guardar("lista",l)?"Guardado en este navegador.":"Este navegador no deja guardar.")};
$("bPdf").onclick=async()=>{const b=$("bPdf");b.disabled=true;
 try{if(!window.jspdf)await cargar("vendor/jspdf.umd.min.js");
  const blob=await Informe.pdf(S,cuentas()),nombre=`${S.dominio||"SIN DOMINIO"} - ${S.tipo} ${S.auto}`.replace(/[\\/:*?"<>|]+/g,"-").trim()+".pdf";
  if(window.claude?.use){const d=await claude.use("downloads");if(!d)return aviso("Acá no se puede descargar.");await d.save({filename:nombre,data:blob})}
  else{const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=nombre;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}
  aviso("Listo: "+nombre)}catch(e){console.error(e);aviso("No se descargó el PDF.")}finally{b.disabled=false}};
$("bWa").onclick=async()=>{const c=cuentas(),l=[`*Posición venta ${S.dominio}*`,S.auto,""];
 if(S.sumarInf)l.push("Informes: "+plata(c.inf));l.push("Posición venta (formularios, verificación y gestión): "+plata(c.doc));
 for(const p of S.pat)if(p.e||p.id!=="proc")l.push(`${p.n}: ${p.e==="con"?plata(importe(p.i))+(p.f?" ("+p.f+")":""):DEUDA[p.e]}`);
 l.push("Multas: "+(S.mEstado==="con"?plata(c.mul):S.mEstado?"sin multas":"sin consultar"),"",`*Total: ${plata(c.total)}*`);
 const tr=S.doc.filter(d=>!d.libre&&!d.e).map(d=>d.n.toLowerCase());if(tr.length)l.push("","Para traer: "+tr.join(", ")+".");
 l.push("","Precios sujetos a modificación. El auto se entrega sin deuda de multas, municipalidad ni rentas.");
 try{await navigator.clipboard.writeText(l.join("\n"));aviso("Resumen copiado.")}catch{aviso("El navegador no dejó copiar.")}};
$("bNuevo").onclick=()=>{const hay=!S.ej&&(S.dominio||S.cliente),y=()=>abrir(nuevo());hay?preguntar("Se limpia el formulario. Si no lo guardaste, se pierde lo cargado.","Empezar uno nuevo",y):y()};
$("bVacio").onclick=()=>abrir(nuevo());$("pregNo").onclick=()=>$("dPreg").close();
function lista(){const q=$("buscar").value.trim().toLowerCase(),l=disco.leer("lista",[]).filter(x=>!q||[x.dominio,x.auto,x.cliente].join(" ").toLowerCase().includes(q));
 $("lista").innerHTML=l.map(x=>`<li><button type="button" class="ab" data-ab="${esc(x.id)}"><b>${esc(x.dominio)}</b> ${esc(x.auto)}<small>${esc(x.cliente)} · ${esc(String(x.fecha).split("-").reverse().join("/"))} · ${plata(cuentas(x).total)}</small></button><button type="button" class="quitar" data-bo="${esc(x.id)}" aria-label="Borrar ${esc(x.dominio)}">×</button></li>`).join("")||"<li>No hay informes guardados.</li>"}
$("bLista").onclick=()=>{$("buscar").value="";lista();$("dLista").showModal()};$("buscar").oninput=lista;
$("lista").onclick=e=>{const b=e.target.closest("button");if(!b)return;const l=disco.leer("lista",[]);
 if(b.dataset.ab){const x=l.find(y=>y.id===b.dataset.ab);$("dLista").close();abrir(clon(x))}
 else preguntar("¿Borrar este informe guardado? No se puede recuperar.","Borrar",()=>{disco.guardar("lista",l.filter(y=>y.id!==b.dataset.bo));lista()})};
$("bValores").onclick=()=>{$("vals").innerHTML=Object.entries(VAL).map(([k,v])=>`<label>${v[0]}<input id="v-${k}" data-plata inputmode="decimal" value="${enCampo(vals[k])}"></label>`).join("");$("dValores").showModal()};
$("bValOk").onclick=()=>{for(const k in VAL)vals[k]=importe($("v-"+k).value);disco.guardar("valores",vals);$("dValores").close();resumen();aviso("Valores guardados para los próximos informes.")};

$("prov").innerHTML='<option value="">Elegir</option>'+PROVS.map(p=>`<option>${p}</option>`).join("");
const arranca=d=>{S=d?.S||disco.leer("borrador",null)||(window.claude?deMuestra():nuevo());todo()};
window.claude?.hot?.snapshot?.(()=>({S}));
window.claude?.hot?.ready?window.claude.hot.ready(arranca):arranca(window.claude?.hot?.data);
}
