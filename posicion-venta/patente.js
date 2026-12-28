// Cuánto paga de patente por año un auto según la ley de su provincia. Es un costo, NO la deuda: nunca se suma ni reemplaza la consulta en Rentas.
// Solo están las provincias leídas en su ley. Escala: [desde, fijo, % sobre el excedente]. Al cambiar el año, actualizar ANIO y las escalas juntos.
const Patente=(()=>{
const ANIO=2026,TIPOS={"":"Auto o SUV","pickup":"Pick-up o utilitario"};
const tramo=(e,v)=>{const[d,f,p]=e.filter(x=>v>=x[0]).pop();return f+(v-d)*p/100};
const CBA=[[0,0,.85],[15785242,134174.56,1.49],[24354374,261854.62,1.85],[32784734,417816.28,2.1]];
const PBA=[[0,0,1],[14100000,141000,2],[18700000,233000,3],[26100000,455000,4],[53900000,1567000,4.5]];
const LEYES={
 "Córdoba":{ley:"Ley 11.090, arts. 55 a 57",url:"https://www.rentascordoba.gob.ar/cms/wp-content/uploads/2026/02/ley_n_11090_%E2%80%93_ley_impositiva_anual_2026.pdf",
  base:["Ver la valuación en Rentas, por patente","https://www.rentascordoba.gob.ar/gestiones/informe/base-imponible/automotor"],
  nota:"No incluye la tasa municipal ni descuentos.",
  calc(v,a,t){if(a<=2008||a<=2016&&v<19400000)return{ex:"No paga impuesto provincial por ser modelo "+a+"."};return{t:Math.max(tramo(CBA,v),t?15000:11500)}}},
 "Buenos Aires":{ley:"Ley 15.558, art. 33",url:"https://normas.gba.gob.ar/documentos/Bd5moXfD.html",
  nota:"No incluye descuentos. Una pick-up afectada a una actividad económica puede pagar 1,5%.",
  calc(v,a){return a<=2015?{no:"Los modelos 2015 y anteriores los cobra el municipio. Consultalo ahí."}:{t:tramo(PBA,v)}}},
 "Santa Fe":{ley:"Ley Impositiva Anual, art. 55",url:"https://www.santafe.gov.ar/index.php/web/content/download/135407/669723/file/LIA%2007%20Patente%20%C3%9Anica%20sobre%20Veh%C3%ADculos%20(Art.%2055%20a%2058).pdf",
  nota:"No incluye descuentos.",
  calc(v,a,t){const e=ANIO-a;return e>15?{no:"Con más de 15 años paga un monto fijo o está exento. Consultalo en la provincia."}:{t:v*(t?2:e<=5?2.3:e<=10?2:1.8)/100}}}};
const DNRPA=["Ver la valuación en la tabla de DNRPA","https://www.dnrpa.gov.ar/valuacion/valuaciones.php"];
const base=p=>LEYES[p]?.base||DNRPA;
function calcular({prov,valor,modelo,tipo},anioHoy=new Date().getFullYear()){
 const l=LEYES[prov],a=+modelo,v=+valor;
 if(!prov)return{falta:"Elegí dónde está radicado."};
 if(!l)return{falta:"Todavía no está cargada la ley de "+prov+". Por ahora: "+Object.keys(LEYES).join(", ")+"."};
 if(!(a>=1950&&a<=anioHoy+1))return{falta:"Poné el año del modelo."};
 if(!(v>0))return{falta:"Poné la valuación fiscal."};
 const r=l.calc(v,a,tipo||"");
 return{...r,anual:r.t===undefined?null:Math.round(r.t),mes:r.t===undefined?null:Math.round(r.t/12),ley:l.ley,url:l.url,nota:l.nota,vieja:anioHoy>ANIO}}
const pesos=n=>"$ "+n.toLocaleString("es-AR");
function html(d,anioHoy){const r=calcular(d,anioHoy);if(r.falta)return`<p class="nota">${r.falta}</p>`;
 return`${r.vieja?`<p class="viejo">Cuenta hecha con la ley de ${ANIO}. Falta cargar la de ${anioHoy||new Date().getFullYear()}.</p>`:""}`+
 (r.anual===null?`<p class="costo"><b>${r.ex||r.no}</b></p>`:`<p class="costo"><b>${pesos(r.anual)} por año</b> <span>${pesos(r.mes)} por mes</span></p>`)+
 `<p class="nota">Estimado ${ANIO}. ${r.nota} <a href="${r.url}" target="_blank" rel="noopener">${r.ley}</a>. No dice si el auto debe: eso se consulta en Rentas.</p>`}
return{ANIO,TIPOS,LEYES,base,calcular,html}})();
