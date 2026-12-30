// Interpretation for local, read-only tools. Never rewrite the input to a command.
const numbers=new Map();
for(const [start,step,list] of [
 [0,1,'zero um dois tres quatro cinco seis sete oito nove dez onze doze treze quatorze quinze dezesseis dezessete dezoito dezenove'],
 [20,10,'vinte trinta quarenta cinquenta sessenta setenta oitenta noventa'],
 [100,100,'cem duzentos trezentos quatrocentos quinhentos seiscentos setecentos oitocentos novecentos']
])list.split(' ').forEach((name,i)=>numbers.set(name,start+step*i));
for(const [word,n] of Object.entries({uma:1,duas:2,catorze:14,cento:100}))numbers.set(word,n);
const group='(?:'+[...numbers.keys()].join('|')+')';
const written=new RegExp('\\b'+group+'(?: e '+group+'){0,2}\\b','g');
const quantified=/^ (?:ovos?|bananas?|tomates?|xicaras?|colheres?|copos?|quartos?|salas?|vagas?|garagens?|garagem|suites?|cozinhas?|banheiros?|lavabos?|pessoas?|porcoes|porcao|demao|demaos|metros?|litros?|gramas?|mil|kg|ml|g|m|m2|unidades?|caixas?|reais)\b/;
export function quantities(text){
 return text.replace(/ por cento\b/g,' %').replace(written,(phrase,offset,s)=>{
  const words=phrase.split(' e '),values=words.map(w=>numbers.get(w));
  if(/^(um|uma)$/.test(phrase)&&!quantified.test(s.slice(offset+phrase.length))&&!/^(\s+por\s+(?:\d|um|dois|tres|quatro|cinco|seis|sete|oito|nove|dez)|$)/.test(s.slice(offset+phrase.length)))return phrase;
  // Preserve independent quantities, e.g. “dois e três”, instead of summing them.
  if(values.some((v,i)=>i&&(values[i-1]<20||values[i-1]<100&&v>=10||v>=100)))return phrase;
  return String(values.reduce((a,b)=>a+b,0));
 }).replace(/\b(\d{1,3})(?:[,.](\d{1,3}))? mil\b/g,(_,n,f='')=>String(+n*1000+Number(f.padEnd(3,'0'))))
 .replace(/(\d) %/g,'$1%');
}
export function localPhrase(input){
 const q=input.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim().replace(/\s+/g,' ')
 .replace(/^(?:(?:e ai|oi|ola|bom dia|boa tarde|boa noite|jarvis|jarves|por favor|pfv)[,!. ]+){1,4}/,'')
 .replace(/[.!?]+$/,'').replace(/,? (?:por favor|pfv)$/,'')
 .replace(/\b(?:qto|qnt|qt)\b/g,'quanto').replace(/\b(?:p|pra)\b(?= \d)/g,'para')
 .replace(/\b(?:notbook|notebok|notebuk)\b/g,'notebook')
 .replace(/\b(?:pcz?inho|computdor|computadro)\b/g,'computador').replace(/\b(?:contruir|construiir)\b/g,'construir')
 .replace(/\b(?:orcament[o]?|orcmento)\b/g,'orcamento').replace(/\btereno\b/g,'terreno')
 .replace(/\b(?:receira|receta)\b/g,'receita').replace(/\b(?:qrtos?)\b/g,'quartos');
 return quantities(q)
  .replace(/^(\d+(?:[,.]\d+)?) *(?:m²|m2|metros? quadrados?) (?:por|a|cada) caixa$/,'cada caixa cobre $1 m²')
  .replace(/^(\d+(?:[,.]\d+)?) *(?:m²|m2|metros? quadrados?) (?:por|a|cada) litro$/,'rende $1 m² por litro')
  .replace(/^(?:na real|na verdade|corrigindo),? (?=(?:faz |faca |ajusta )?(?:pra|para) \d)/,'')
  .replace(/^(?:e )?se eu (?:tiver|so tiver) (?=\d)/,'tenho ')
  .replace(/^(?:e )?(?:se (?:eu )?(?:comprar|conseguir|ganhar|tiver) )?(?:com )?(?=(?:desconto de |\d+(?:[,.]\d+)?% (?:de )?desconto))/,'')
  .replace(/^(?:agora |na verdade,? )?sem (garagem|lavabo|cozinha|suite|vaga|sala|banheiro)s?$/,'quero 0 $1')
  .replace(/^(?:com |e )?mais (?=(?:r\$ *)?\d+.*frete)/,'')
  .replace(/^(?:mais |com |e )?(?:r\$ *)?(\d+(?:[,.]\d+)?) (?:reais )?(?:de |do )?frete$/,'frete de $1')
  .replace(/^(?:mais |com |e )?(?:um )?desconto de /,'desconto de ');
}
export const simpler=/^(?:(?:nao|n) entendi(?:[, ]+|$))?(?:(?:me )?(?:pode )?(?:explica|explique|explicar)(?: isso)?(?: de novo)? )?(?:mais (?:simples|facil|devagar)|de (?:um jeito|forma) mais (?:simples|facil)|como (?:se eu fosse|para (?:um|uma)) (?:um |uma )?(?:iniciante|crianca)|para iniciantes|com outras palavras)$|^(?:nao|n) entendi(?: nada| isso)?$/;

// At most one insert, deletion, substitution or adjacent swap in a lesson label.
// The caller only offers candidates and never interprets them as commands.
export function nearLabel(a,b){
 if(a===b||a.length<5||b.length<5||Math.abs(a.length-b.length)>1||!/^[a-z ]+$/.test(a+b))return false;
 let i=0;
 while(a[i]===b[i])i++;
 if(a.length!==b.length)return a.length>b.length?a.slice(i+1)===b.slice(i):b.slice(i+1)===a.slice(i);
 return a.slice(i+1)===b.slice(i+1)||a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2);
}
