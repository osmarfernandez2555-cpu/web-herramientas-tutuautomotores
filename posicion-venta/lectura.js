// Lectura de lo que devuelven los sitios oficiales: el PDF de SUATS y el texto copiado de Rentas y la Municipalidad.
// Regla: si algo no se reconoce, se avisa. Nunca se asume "sin deuda".
(function(raiz){
const plano=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const patente=s=>String(s||"").toUpperCase().replace(/[^A-Z0-9]/g,"");

// Acepta 1.234.567,89 · 61500.00 · 80000
function importe(v){
 if(typeof v==="number")return isFinite(v)?v:0;
 let s=String(v??"").replace(/[^\d.,-]/g,"");
 if(s.includes(","))s=s.replace(/\./g,"").replace(",",".");
 else if(/^-?\d{1,3}(\.\d{3})+$/.test(s))s=s.replace(/\./g,"");
 const n=parseFloat(s);return isFinite(n)?Math.round(n*100)/100:0}
const suma=l=>Math.round(l.reduce((a,b)=>a+b,0)*100)/100;
const patentesEn=t=>[...new Set((t.toUpperCase().match(/\b([A-Z]{2}\d{3}[A-Z]{2}|[A-Z]{3}\d{3}|[A-Z]\d{3}[A-Z]{3}|\d{3}[A-Z]{3})\b/g)||[]))];

function leerSuats(texto){
 const t=texto.replace(/\s+/g," "),r={fuente:"suats",avisos:[],multas:[]};
 const dom=/Dominio:\s*([A-Z0-9]{6,7})\b/i.exec(t);
 if(!dom||!/Infracciones/i.test(t))return null;
 r.dominio=patente(dom[1]);
 const au=/Automotor:\s*(.+?)\s*Dominio:/i.exec(t);if(au)r.auto=au[1].replace(/\s*\([^)]*\)\s*-\s*(\d{4})$/," $1").trim();
 const ti=/Apellido y Nombre:\s*(.+?)\s*-\s*(?:D\.?N\.?I|C\.?U\.?I|L\.?[EC]|Porcentaje)/i.exec(t);if(ti)r.titular=ti[1].trim();
 const MES="enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre".split(" ");
 const fe=/(\d{1,2}) de ([a-z]+) de (\d{4})/i.exec(t);if(fe){let m=MES.indexOf(fe[2].toLowerCase().replace("setiembre","septiembre"));if(m>=0)r.fecha=`${fe[3]}-${String(m+1).padStart(2,"0")}-${fe[1].padStart(2,"0")}`}
 const nc=/Jurisdicciones No Consultadas\s+(.+?)(?:$|\s*Jurisdicciones Consultadas)/i.exec(t)||/no se encuentran incluidas en la consulta\s+(.+?)\s+Informe de Infracciones/i.exec(t);
 if(nc)r.noConsultadas=nc[1].split(/\s+-\s*/).map(x=>x.trim()).filter(x=>x&&x.length<60);
 const existe=/CONSTATO LA EXISTENCIA/i.test(plano(t)),no=/CONSTATO LA INEXISTENCIA/i.test(plano(t));
 const cuerpo=(/Informe de Infracciones Exigibles\s+(.+?)(?:C[oó]digos de Infracciones|Jurisdicciones Consultadas)/i.exec(t)||[])[1]||"";
 const cods={},cs=(/C[oó]digos de Infracciones\s+(.+?)\s*Jurisdicciones Consultadas/i.exec(t)||[])[1]||"";
 for(const m of cs.matchAll(/(?:^|\s)([A-Z0-9.]{1,12}) - (.+?)(?=\s[A-Z0-9.]{1,12} - |$)/g))cods[m[1]]=m[2].trim();
 const re=/(.*?)SUBTOTAL\s*\$?\s*([\d.,]+)/g;let m;
 while((m=re.exec(cuerpo))){
  const lugar=m[1].split(/N[°ºo]?\s*Acta/i)[0].replace(/^.*?TOTAL\s*\$?\s*[\d.,]+/i,"").trim();
  const fechas=[...m[1].matchAll(/(\d{2}\/\d{2}\/\d{4})\s*\$/g)].map(x=>x[1]);
  const que=[...new Set([...m[1].matchAll(/\b\d{5,}\s+(\S+)\s+(?:N\/A|\d{2}\/\d{2}\/\d{4})/g)].map(x=>cods[x[1]]||""))].filter(Boolean);
  r.multas.push({l:lugar.toUpperCase()||"SIN LUGAR",f:[...new Set(fechas)].join(" - "),o:que.join(" / ").toUpperCase().slice(0,120),i:importe(m[2])})}
 const tot=/(?:^|\s)TOTAL\s*\$?\s*([\d.,]+)\s*$/i.exec(cuerpo.trim()),s=suma(r.multas.map(x=>x.i));
 r.total=tot?importe(tot[1]):s;
 r.estado=no&&!r.multas.length?"sin":existe||r.multas.length?"con":"";
 if(r.estado==="con"&&(!r.multas.length||Math.abs(s-r.total)>.01))r.avisos.push("La suma de las multas leídas no coincide con el total del informe. Revisalas contra el PDF.");
 if(!r.estado)r.avisos.push("No encontré en el PDF si el auto tiene o no multas. Cargalo a mano.");
 if(r.noConsultadas?.length)r.avisos.push("El informe no consultó: "+r.noConsultadas.join(", ")+". Ahí puede haber multas que no figuran.");
 return r}

function periodo(l){if(!l.length)return"";const o=[...l].sort((a,b)=>a.a-b.a||a.c-b.c),p=x=>String(x.c).padStart(2,"0")+"/"+x.a,a=p(o[0]),b=p(o[o.length-1]);return a===b?a:a+" AL "+b}

function leerTexto(texto){
 const t=texto.replace(/[\u00a0\t ]+/g," "),r={avisos:[],dominios:patentesEn(t)};
 const ta=/Total adeudado:?\s*\$\s*([\d.,]+)/i.exec(t);
 if(ta){ // Municipalidad de Córdoba
  const cu=[...t.matchAll(/(20\d{2})\s+(\d{1,2})\s+\d{2}-\d{2}-\d{4}/g)].map(m=>({a:+m[1],c:+m[2]}));
  Object.assign(r,{fuente:"Municipalidad de Córdoba",fila:"muni",total:importe(ta[1]),periodos:periodo(cu)});
  r.estado=r.total>0?"con":"sin";
  r.avisos.push("Mirá también las solapas Planes, Juicios y Multas: ese total es solo de cuotas.");
  return r}
 if(/Rentas|Impuesto provincial|Tasa municipal/i.test(t)&&/(EN MORA|POR VENCER)/.test(t)){ // Rentas Córdoba
  let anio=0;const mora=[],prox=[];
  for(const m of t.matchAll(/(?:^|\n)\s*(20\d{2})\s*(?=\n)|(EN MORA|POR VENCER)\s+Cuota (\d+)\/\d+[\s\S]*?\$\s*([\d.]+)(?:,|\s+)(\d{2})(?!\d)/g)){
   if(m[1]){anio=+m[1];continue}
   const v=/Venc(?:ió|e) el \d{2}\/\d{2}\/(\d{4})/.exec(m[0]);
   (m[2]==="EN MORA"?mora:prox).push({a:anio||+(v?.[1]||0),c:+m[3],i:importe(m[4]+","+m[5])})}
  const estados=(t.match(/EN MORA|POR VENCER/g)||[]).length;
  const muni=/Volver\s+Tasas? municipal/i.test(t);
  Object.assign(r,{fuente:muni?"Rentas Córdoba (tasa municipal)":"Rentas Córdoba",fila:muni?"muni":"rentas",total:suma(mora.map(x=>x.i)),periodos:periodo(mora)});
  r.estado=mora.length?"con":"sin";
  if(estados!==mora.length+prox.length)r.avisos.push("Hay cuotas que no pude leer. Revisá el total contra la página.");
  if(prox.length)r.avisos.push("No sumé lo que todavía no venció: "+prox.map(x=>"cuota "+x.c+" por $ "+x.i.toLocaleString("es-AR",{minimumFractionDigits:2})).join(", ")+".");
  if(!muni)r.avisos.push("Falta el paso Tasa municipal de la misma página: copialo y pegalo también.");
  return r}
 return null}

const api={importe,suma,patente,leerSuats,leerTexto};
if(typeof module!=="undefined")module.exports=api;else raiz.Lectura=api;
})(this);
