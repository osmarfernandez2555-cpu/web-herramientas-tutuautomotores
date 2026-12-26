// Arma el PDF con el mismo formato que la planilla que usa Tutu.
const Informe={async pdf(s,c){
 const d=new jspdf.jsPDF({unit:"mm",format:"a4"}),X=8,W=194,A=[41,42,62,26,23],pos=A.map((_,i)=>X+A.slice(0,i).reduce((a,b)=>a+b,0));
 const mon=n=>(+n||0).toLocaleString("es-AR",{minimumFractionDigits:2,maximumFractionDigits:2}),{importe}=Lectura;
 const fe=f=>/^\d{4}-/.test(f||"")?f.split("-").reverse().join("/"):f||"";
 const H=5.2;let y=8;d.setLineWidth(.2);
 const letra=(t,b)=>{d.setFont("helvetica",b?"bold":"normal");d.setFontSize(t)};
 const cabe=(t,w,x,yy,al,t0=7)=>{t=String(t??"").replace(/\s+/g," ").trim();if(!t)return;let k=t0,l;const b=d.getFont().fontStyle;for(;k>=4.6;k-=.2){d.setFontSize(k);l=d.splitTextToSize(t,w-1.6);if(l.length===1)break}
  if(l.length>1){k=5;d.setFontSize(k);l=d.splitTextToSize(t,w-1.6);if(l.length>2){l=l.slice(0,2);l[1]=l[1].slice(0,-1)+"..."}}
  const px=al==="center"?x+w/2:al==="right"?x+w-.8:x+.8,n=l.length;l.forEach((q,i)=>d.text(q,px,yy+H/2+k*.125+(i-(n-1)/2)*k*.37,{align:al||"left"}));d.setFont("helvetica",b)};
 const hoja=h=>{if(y+h>287){d.addPage();y=10}};
 const banda=(t,cols)=>{hoja(H*(cols?3:2));d.setFillColor(31,56,100);d.rect(X,y,W,cols?H*1.9:H,"F");d.setTextColor(255);letra(8.5,1);d.text(t,X+W/2,y+3.7,{align:"center"});y+=H;
  if(cols){letra(7,1);cols.forEach((q,i)=>q&&d.text(q,pos[i]+A[i]/2,y+2.9,{align:"center"}));y+=H*.9}d.setTextColor(0)};
 const fila=(v,neg)=>{hoja(H);A.forEach((w,i)=>d.rect(pos[i],y,w,H));letra(7,neg);cabe(v[0],A[0],pos[0],y);cabe(v[1],A[1],pos[1],y,"center");cabe(v[2],A[2],pos[2],y,neg?"right":"center");
  if(v[3]!==""&&v[3]!=null){letra(7,neg);d.setFontSize(7);d.text("$",pos[3]+1,y+3.6);d.text(mon(v[3]),pos[3]+A[3]-1,y+3.6,{align:"right"})}letra(7);cabe(v[4],A[4],pos[4],y);y+=H};
 // Encabezado
 d.rect(X,y,W,31);
 try{const b=await(await fetch("logo-informe.png")).blob(),u=await new Promise((ok,mal)=>{const r=new FileReader;r.onload=()=>ok(r.result);r.onerror=mal;r.readAsDataURL(b)});d.addImage(u,"PNG",X+W/2-31,y+2,62,15.8)}catch{letra(20,1);d.text("TUTU AUTOMOTORES",X+W/2,y+13,{align:"center"})}
 letra(15,1);d.text("INFORME DE "+s.tipo,X+W/2,y+26,{align:"center"});y+=31;
 const rec=s.tipo==="RECEPCION",cab=[["CLIENTE",s.cliente,"FECHA",fe(s.fecha)],["AUTO",s.auto,"REGISTRO N°",s.registro],[rec?"OPERACIÓN":"TELEFONO",rec?s.operacion:s.tel,"DOMINIO",s.dominio]],B=[26,118,20,30];
 for(const r of cab){let x=X;r.forEach((t,i)=>{d.rect(x,y,B[i],H);letra(7,i%2===0);cabe(t,B[i],x,y,i===1?"center":"left");x+=B[i]});y+=H}
 // Informes
 const mu={"":"SIN CONSULTAR",sin:"SIN NOVEDADES",con:"TIENE MULTAS"}[s.mEstado];
 banda(rec?"ESTADO DOCUMENTACION":"ESTADO DE INFORMES",["INFORMES","FECHA","OBSERVACIONES","IMPORTE","DETALLE"]);
 s.inf.forEach((x,i)=>fila([x.n,fe(x.f),i?mu:x.o||(x.f?"":"SIN CONSULTAR"),importe(x.i)||"",""]));
 fila(["","","SUBTOTAL:",c.inf,s.sumarInf?"":"No suma al total"],1);
 banda("DOCUMENTACION A TRAER");
 for(const x of s.doc)fila([x.n,x.libre?x.f:x.e==="si"?"SI":x.e==="no"?"NO POSEE":"",x.o||(!x.libre&&!x.e?"TRAER EN EL MOMENTO DE LA OPERACIÓN.":""),importe(x.i)||"",""]);
 fila(["","","SUBTOTAL:",c.doc,""],1);
 letra(6.5);const nt=d.splitTextToSize("NOTA: "+String(s.nota||"").replace(/\n+/g," // "),W-2),hn=Math.max(H,nt.length*2.7+2);hoja(hn+7);d.rect(X,y,W,hn);d.text(nt,X+.8,y+3.2);y+=hn;
 d.rect(X,y,W,7);letra(7.5,1);d.text("EN CASO DE FALTAR TUERCA ANTIRROBO - MANUAL - SEGUNDA LLAVE TIENE COSTO ADICIONAL",X+W/2,y+4.5,{align:"center"});y+=7;
 banda("ESTADO DE DEUDA PATENTES",["","PERIODOS","OBSERVACIONES","IMPORTE","DETALLE"]);
 for(const x of s.pat){const e={"":x.id==="proc"?"":"SIN CONSULTAR",sin:"NO REGISTRA DEUDA",ex:"EXENTO",con:""}[x.e||""];fila([x.n,x.f,[e,x.o].filter(Boolean).join(" - "),x.e==="con"?importe(x.i):"",""])}
 fila(["","","SUBTOTAL:",c.pat,""],1);
 banda("ESTADO DE DEUDA INFRACCIONES",["LUGAR DE INFRACCIÓN","FECHA DE INFRACCIÓN","OBSERVACIONES","IMPORTE","DETALLE"]);
 const m=s.mEstado==="con"?s.mul:[{l:"",f:"",o:s.mEstado?"NO REGISTRA MULTAS":"SIN CONSULTAR",i:""}];
 for(const x of m)fila([x.l,x.f,x.o,x.i===""?"":importe(x.i),""]);
 fila(["","","SUBTOTAL:",c.mul,""],1);fila(["","","TOTAL:",c.total,""],1);
 if(rec){fila(["","","POSICIÓN VENTA:",c.doc,""],1);fila(["","","DEUDA (PATENTES Y MULTAS):",c.deuda,""],1)}
 const v=importe(s.valor);if(v){fila(["","","VALOR DEL AUTO:",v,""],1);fila(["","","QUEDA PARA EL CLIENTE:",v-c.total,""],1)}
 return d.output("blob")}};
