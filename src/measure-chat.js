// Conversions stay within one physical dimension. Reuse the original quantity
// across follow-ups instead of reparsing an already rounded result.
import {lastMeaningfulTurn} from './social-dialogue.js';

const topic='Conversão de unidades';
const units=new Map();
function define(type,symbol,scale,names,offset=0){
 const unit={type,symbol,scale,offset};
 for(const name of names.split(' '))units.set(name,unit);
}
define('distância','mm',.001,'mm milimetro milimetros');
define('distância','cm',.01,'cm centimetro centimetros');
define('distância','m',1,'m metro metros');
define('distância','km',1000,'km quilometro quilometros');
define('distância','pol',.0254,'pol polegada polegadas');
define('distância','mi',1609.344,'mi milha milhas');
define('massa','mg',.001,'mg miligrama miligramas');
define('massa','g',1,'g gr grama gramas');
define('massa','kg',1000,'kg quilo quilos quilograma quilogramas');
define('massa','t',1000000,'t tonelada toneladas');
define('volume','mL',.001,'ml mililitro mililitros');
define('volume','L',1,'l litro litros');
define('volume','m³',1000,'m3 m³');
define('área','m²',1,'m2 m²');
define('área','km²',1e6,'km2 km²');
define('área','ha',10000,'ha hectare hectares');
define('tempo','ms',.001,'ms milissegundo milissegundos');
define('tempo','s',1,'s seg segundo segundos');
define('tempo','min',60,'min minuto minutos');
define('tempo','h',3600,'h hr hrs hora horas');
define('tempo','dias',86400,'dia dias');
define('tempo','semanas',604800,'semana semanas');
define('distância','ft',.3048,'ft pe pes');
define('distância','yd',.9144,'yd jarda jardas');
define('massa','lb',453.59237,'lb lbs libra libras');
define('área','cm²',.0001,'cm2 cm²');
define('área','mm²',.000001,'mm2 mm²');
define('volume','cm³',.001,'cm3 cm³');
define('energia','J',1,'j joule joules');
define('energia','kJ',1000,'kj quilojoule quilojoules');
define('energia','Wh',3600,'wh');
define('energia','kWh',3600000,'kwh');
define('potência','W',1,'w watt watts');
define('potência','kW',1000,'kw quilowatt quilowatts');
define('velocidade','km/h',1/3.6,'km/h kmh');
define('velocidade','m/s',1,'m/s');
define('temperatura','°C',1,'°c c celsius');
define('temperatura','°F',5/9,'°f f fahrenheit',32);
define('temperatura','K',1,'k kelvin',273.15);
define('dados','B',1,'byte bytes');
define('dados','kB',1e3,'kb kilobyte kilobytes');
define('dados','MB',1e6,'mb megabyte megabytes');
define('dados','GB',1e9,'gb gigabyte gigabytes');
define('dados','TB',1e12,'tb terabyte terabytes');
define('dados','KiB',1024,'kib kibibyte kibibytes');
define('dados','MiB',1024**2,'mib mebibyte mebibytes');
define('dados','GiB',1024**3,'gib gibibyte gibibytes');
const number=new Intl.NumberFormat('pt-BR',{maximumSignificantDigits:12,useGrouping:false});
const clean=input=>input.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim()
 .replace(/\s+/g,' ').replace(/^(?:jarvis[, ]+|por favor[, ]+){1,2}/,'').replace(/[?!\.]+$/,'')
 .replace(/\bcentimetros? quadrados?\b/g,'cm²').replace(/\bmilimetros? quadrados?\b/g,'mm²').replace(/\bcentimetros? cubicos?\b/g,'cm³')
 .replace(/\bmetros? quadrados?\b/g,'m²').replace(/\bquilometros? quadrados?\b/g,'km²')
 .replace(/\bmetros? cubicos?\b/g,'m³').replace(/\bgraus? (celsius|fahrenheit)/g,'$1')
 .replace(/\bquilometros? por hora\b/g,'km/h').replace(/\bmetros? por segundo\b/g,'m/s');
function parse(input){
 // In Brazilian notation 1.000 is a thousand, but 0.001 is a decimal.
 const q=clean(input).replace(/\b[1-9]\d{0,2}(?:\.\d{3}){1,3}(?=,\d|\s|[a-z°])/g,
  (s,i,raw)=>raw[i-1]==='.'||raw[i-1]===','?s:s.replaceAll('.',''));
 const m=q.match(/^(?:(?:quanto|qnt|qto) (?:e|da|sao|vale|equivale|fica)|(?:converta|converter|transforme|transformar|passe|calcule))? *(-?\d{1,12}(?:[.,]\d{1,8})?) *([a-z°/²³23]+) (?:em|para|pra) ([a-z°/²³23]+)$/);
 const r=!m&&q.match(/^quant[oa]s? ([a-z°/²³23]+) (?:tem|ha em|sao|equivalem a) (-?\d{1,12}(?:[.,]\d{1,8})?) *([a-z°/²³23]+)$/);
 if(!m&&!r)return null;
 const [,value,src,dst]=m||[null,r[2],r[3],r[1]];
 if(!units.has(src)||!units.has(dst))return null;
 return {value:Number(value.replace(',','.')),from:units.get(src),to:units.get(dst)};
}
function convert({value,from,to}){
 if(from.type!==to.type)return {text:'Não posso converter '+from.type+' em '+to.type+' só com essa medida. Informe duas unidades da mesma grandeza.'};
 const base=(value-from.offset)*from.scale;
 if(from.type==='temperatura'&&base< -273.15000001)return {text:'Essa temperatura está abaixo do zero absoluto. Confira a unidade e o valor.'};
 const result=base/to.scale+to.offset;
 const show=n=>number.format(from.type==='temperatura'&&Math.abs(n)<1e-13?0:n||0);
 const info=from.type==='dados'?'\nUso bytes. MB e GB são decimais. MiB e GiB usam potências de 1024.':'';
 return {topic,text:show(value)+' '+from.symbol+' = '+show(result)+' '+to.symbol+info};
}
export function measureChat(input,turns=[]){
 if(typeof input!=='string'||input.length>150||/[\r\n;:]/.test(input))return null;
 const direct=parse(input);
 if(direct)return convert(direct);
 const next=clean(input).match(/^(?:e |agora )?(?:em|para|pra) ([a-z°/²³23]+)$/);
 if(!next||!units.has(next[1]))return null;
 let recent=turns.slice(-30);
 while(recent.length){
  const last=lastMeaningfulTurn(recent);
  if(last?.topic!==topic)return null;
  const original=parse(last.input);
  if(original&&convert(original).text===last.answer)return convert({...original,to:units.get(next[1])});
  recent=recent.slice(0,recent.lastIndexOf(last));
 }
 return null;
}
