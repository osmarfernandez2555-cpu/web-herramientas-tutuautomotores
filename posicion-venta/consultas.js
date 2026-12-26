// Sitios oficiales según dónde está radicado el auto. Lo usan Posición venta y Consultas.
// Cada consulta: nombre, qué se ve ahí, dirección.
const PROVINCIAS="Córdoba|Buenos Aires|CABA|Catamarca|Chaco|Chubut|Corrientes|Entre Ríos|Formosa|Jujuy|La Pampa|La Rioja|Mendoza|Misiones|Neuquén|Río Negro|Salta|San Juan|San Luis|Santa Cruz|Santa Fe|Santiago del Estero|Tierra del Fuego|Tucumán".split("|");
function consultasDe(p,registro){const g=q=>"https://www.google.com/search?q="+encodeURIComponent(q),l=[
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
 if(p&&p!=="Córdoba")l.push(["Municipalidad del titular","Busca la página oficial, si el municipio cobra aparte.",g("municipalidad "+(registro||p)+" deuda automotor dominio sitio oficial gob.ar")]);
 l.push(["Multas nacionales (Seguridad Vial)","Por patente, jurisdicciones adheridas. Tiene control de robot.","https://consultainfracciones.seguridadvial.gob.ar/"]);
 return l}
