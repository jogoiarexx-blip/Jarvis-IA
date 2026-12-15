// Closed numeric templates for three worked examples. No expression evaluation.
const format=n=>n.toLocaleString('pt-BR',{maximumFractionDigits:4});
export function studyCalculation(input){
 if(typeof input!=='string'||input.length>180||/[\r\n;]/.test(input))return null;
 const q=input.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim()
  .replace(/^jarvis[, ]+/,'').replace(/[.!?]+$/,'').replace(/\s+/g,' ');
 const frame=q.match(/^(?:(?:calcule|calcular) (?:o )?(?:orcamento|tempo)(?: por quadro)? (?:para|de)|quantos (?:ms|milissegundos) (?:por quadro |por frame )?(?:em|a|para)|tempo por quadro (?:em|a|para)) (\d{1,4}) ?fps(?: com (\d{1,4}(?:[,.]\d{1,3})?) ?ms)?$/);
 if(frame){
  const rate=Number(frame[1]),used=Number(frame[2]?.replace(',','.'));
  if(!rate)return {topic:null,text:'Escolha uma taxa positiva de quadros.'};
  const limit=1000/rate;
  const detail=Number.isFinite(used)?'\nCom '+format(used)+' ms, '+(used>limit?'o excesso é de ':'a folga é de ')+format(Math.abs(limit-used))+' ms.':'';
  return {topic:'Orçamento por quadro',text:format(rate)+' FPS · 1.000 ÷ '+rate+' = '+format(limit)+' ms por quadro.'+detail+'\nIsso é um alvo. Para conferir a estabilidade, compare os tempos medidos na mesma rota e observe P95 e P99.'};
 }
 const texture=q.match(/^(?:quanto (?:pesa|ocupa) (?:uma |a )?textura|(?:calcule |calcular )?memoria (?:de uma |da )?textura) (?:rgba8 )?(\d{1,5}) ?[x×] ?(\d{1,5})(?: rgba8)?(?: (com|sem) mipmaps)?$/);
 if(texture){
  let w=Number(texture[1]),h=Number(texture[2]);
  if(!w||!h||w>32768||h>32768)return {topic:null,text:'Use largura e altura de 1 a 32768 pixels.'};
  const line=w+' × '+h+' × 4 bytes',base=w*h*4;
  let total=base,levels=1;
  if(texture[3]==='com')while(w>1||h>1){
   w=Math.max(1,Math.floor(w/2));h=Math.max(1,Math.floor(h/2));total+=w*h*4;levels++;
  }
  return {topic:'Mipmaps',text:'Estimativa para uma textura RGBA8 sem compressão.\nBase · '+line+' = '+format(base)+' bytes.'+
   (levels>1?'\nCadeia de '+levels+' níveis, incluindo a base. Cada dimensão é dividida por dois até 1 × 1, arredondando para baixo.':'\nApenas o nível base.')+
   '\nTotal · '+format(total)+' bytes ('+format(total/1048576)+' MiB).\nO arquivo em disco, o alinhamento da GPU e cópias extras podem ter outros custos.'};
 }
 const net=q.match(/^(?:quantos parametros (?:tem |ha em )?(?:uma |a )?rede|(?:calcule |calcular )?(?:os )?parametros (?:da |de uma )?rede)(?: densa)?[ :]+(\d{1,6}(?: *(?:→|->|x|×|-) *\d{1,6}){1,11})(?: (com|sem) vies(?:es)?)?$/);
 if(!net)return null;
 const dims=net[1].split(/ *(?:→|->|x|×|-) */).map(Number),bias=net[2]!=='sem';
 if(dims.includes(0))return {topic:null,text:'Cada camada precisa de ao menos uma unidade.'};
 let count=0;
 const lines=dims.slice(1).map((n,i)=>{
  const size=dims[i]*n+(bias?n:0);count+=size;
  return format(dims[i])+' × '+format(n)+(bias?' + '+format(n):'')+' = '+format(size);
 });
 return {topic:'Custo de uma camada densa',text:['Rede densa '+(bias?'com um viés por saída':'sem vieses'),...lines,
  'Total · '+format(count)+' parâmetros.',
  'Em float32 · '+format(count*4)+' bytes. Ativações, gradientes e estado do otimizador exigem memória adicional.'].join('\n')};
}
