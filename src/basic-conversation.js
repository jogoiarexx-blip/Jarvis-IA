// Basic conversation primitives. Full-phrase recognition, not generative language.
const normalize=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();
const greeting=/^(?:ola|oi|opa|salve|bom dia|boa tarde|boa noite)(?=$|\s|[,!.?])/;
// Strip only salutations and vocatives, never arbitrary request text.
export function greetingPrefix(input){
 if(typeof input!=='string'||input.length>2000)return {greeted:false,rest:''};
 let rest=normalize(input).replace(/[,!.?]+/g,' ').replace(/[ \t]+/g,' ').trim(),greeted=false;
 rest=rest.replace(/^(?:jarvis|jarves)(?:\s+|$)/,'');
 for(let i=0;i<6;i++){const m=greeting.exec(rest);if(!m)break;greeted=true;rest=rest.slice(m[0].length).trim().replace(/^(?:jarvis|jarves)(?:\s+|$)/,'').trim();}
 if(greeted)rest=rest.replace(/\s+(?:jarvis|jarves)$/,'').trim();
 return {greeted,rest};
}
// Bounded arithmetic with explicit operators, no eval, no arbitrary expressions.
export function basicCalculation(input){
 if(typeof input!=='string'||input.length>120||/[\r\n;:]/.test(input))return null;
 const s=normalize(input).replace(/^(?:jarvis|jarves)[, ]+/,'').replace(/[?!]+$/,'').trim();
 const m=/^(?:(?:(?:(?:voce|vc) sabe )?(?:quanto|qnt|qto) (?:e|da)|calcule|calcular|qual (?:e )?o resultado de)\s+)?(-?\d{1,9}(?:[.,]\d{1,6})?)\s*(\+|-|\*|x|×|\/|÷|mais|menos|vezes|dividido por|multiplicado por)\s*(-?\d{1,9}(?:[.,]\d{1,6})?)\s*(?:=)?$/.exec(s);
 if(!m)return null;
 const a=Number(m[1].replace(',','.')),b=Number(m[3].replace(',','.')),op=m[2];
 const div=['/','÷','dividido por'].includes(op);
 if(div&&b===0)return 'Não é possível dividir por zero.';
 const n=['+','mais'].includes(op)?a+b:['-','menos'].includes(op)?a-b:div?a/b:a*b;
 if(!Number.isFinite(n)||Math.abs(n)>Number.MAX_SAFE_INTEGER)return 'O resultado excede o limite de precisão deste cálculo local.';
 return 'O resultado é '+new Intl.NumberFormat('pt-BR',{maximumFractionDigits:10,useGrouping:false}).format(n)+'.';
}
