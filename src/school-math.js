// Small closed grammars. Do not evaluate expressions supplied by the user.
const show=n=>n.toLocaleString('pt-BR',{maximumFractionDigits:8,useGrouping:false});
const value=t=>Number(t.replace(',','.'));
const reply=text=>({topic:'Matemática aplicada',text});
const fit=n=>Number.isFinite(n)&&Math.abs(n)<=Number.MAX_SAFE_INTEGER&&(!n||Math.abs(n)>=1e-8);
export function schoolMath(input){
 if(typeof input!=='string'||input.length>250||!/\d/.test(input)||/[\n\r:]/.test(input))return null;
 const q=input.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim().replace(/\s+/g,' ').replace(/[?!\.]+$/,'')
  .replace(/^(?:jarvis|por favor)[, ]+/,'').replace(/^(?:quanto (?:e|da) |qual (?:e )?(?:o |a )?|calcule (?:a |o )?|calcular (?:a |o )?|resolva (?:a equacao )?|me diga a )/,'');
 const list=q.match(/^(?:a )?(media(?: aritmetica)?|mediana|soma) (?:de|entre|dos numeros) ([-\d.,; e]+)$/);
 if(list){
  const entries=list[2].split(/\s*(?:;|,\s+| e )\s*|\s+/);
  if(entries.length<2||entries.length>30||entries.some(x=>!/^[-]?\d{1,8}(?:[,.]\d{1,5})?$/.test(x)))return reply('Separe os números com ponto e vírgula ou vírgula seguida de espaço. Exemplo — “média de 7,5; 8; 9”.');
  const numbers=entries.map(value),sum=numbers.reduce((a,b)=>a+b,0),n=numbers.length;
  if(list[1]==='mediana'){
   const ordered=numbers.slice().sort((a,b)=>a-b),middle=Math.floor(n/2);
   const result=n%2?ordered[middle]:(ordered[middle-1]+ordered[middle])/2;
   return reply('Mediana = '+show(result)+'\n\nOrdem crescente\n'+ordered.map(show).join(' • ')+'\n'+(n%2?'Usei o termo central.':'Usei a média dos dois termos centrais.'));
  }
  if(list[1]==='soma')return reply('Soma = '+show(sum)+'\n'+n+' valores.');
  return reply('Média = '+show(sum/n)+'\n\nSomei os '+n+' valores e dividi pela quantidade.\n'+show(sum)+' ÷ '+n+' ≈ '+show(sum/n));
 }
 const power=q.match(/^(\d{1,6}(?:[.,]\d{1,4})?)(?:\s*\^\s*| elevad[oa] (?:a |ao )?| ao )(-?\d{1,3}|quadrado|cubo)$/);
 if(power){
  const x=value(power[1]),n=({quadrado:2,cubo:3})[power[2]]??Number(power[2]),r=x**n;
  if((!x&&n<=0)||!fit(r)||r===0&&x)return reply('Essa potência é indefinida ou excede a precisão da calculadora.');
  return reply(show(x)+'^'+n+(Number.isSafeInteger(r)?' = ':' ≈ ')+show(r)+(n>1&&n<=8?'\n'+Array(n).fill(show(x)).join(' × '):''));
 }
 const root=q.match(/^(?:a )?raiz (?:quadrada )?de (-?\d{1,10}(?:[.,]\d{1,5})?)$/);
 if(root){
  const x=value(root[1]);
  if(x<0)return reply('Esse número não tem raiz quadrada real.');
  return reply('√'+show(x)+' ≈ '+show(Math.sqrt(x))+'\nA raiz quadrada principal é não negativa.');
 }
 const eq=q.replaceAll(' ','').match(/^(-?\d{0,6})x([+-]\d{1,7})=(-?\d{1,7})$/);
 if(eq){
  const a=Number(eq[1]==='-'?-1:eq[1]||1),b=Number(eq[2]),c=Number(eq[3]);
  if(!a)return reply(b===c?'Qualquer valor de x satisfaz essa igualdade.':'Essa igualdade não tem solução.');
  return reply('x '+((c-b)%a?'≈':'=')+' '+show((c-b)/a)+'\n\nSubtraia ('+b+') dos dois lados.\n'+a+'x = '+(c-b)+'\nDivida ambos por '+a+'.\nx = '+(c-b)+' ÷ '+a);
 }
 const p=q.match(/^se (\d{1,6}(?:[.,]\d{1,3})?) ([a-z]{2,18}) custa(?:m)? (?:r\$ ?)?(\d{1,7}(?:[.,]\d{1,2})?)(?: reais| real)?,? quanto custa(?:m)? (\d{1,6}(?:[.,]\d{1,3})?)(?: ([a-z]{2,18}))?$/);
 if(p&&(!p[5]||p[5].replace(/s$/,'')===p[2].replace(/s$/,''))){
  const a=value(p[1]),b=value(p[3]),c=value(p[4]);
  if(!a||!fit(b/a*c))return reply('Confira a quantidade inicial e os preços. A quantidade inicial precisa ser positiva.');
  return reply('Total estimado de '+(b/a*c).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})+'\n\nMantendo o mesmo preço por unidade, divida o total inicial pela quantidade e multiplique pela nova quantidade.\n('+show(b)+' ÷ '+show(a)+') × '+show(c)+' ≈ '+show(b/a*c));
 }
 return null;
}
