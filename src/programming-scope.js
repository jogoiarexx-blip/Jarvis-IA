// Bounded Portuguese planning grammar. All output stays in a reviewable draft.
const fold=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
const directive='(?:meta |(?:no )?m[ií]nimo |(?:no )?m[aá]ximo |pelo menos |n[aã]o |nunca |sem |evitar |preserv(?:e|ar) |mantenha |manter |(?:testar|teste|publicar|publique|corrigir|corrija|otimizar|otimize|crie|criar|implementar|implemente|adicionar|adicione|remover|remova|usar|use|gerar|gere|melhorar|melhore|validar|valide|reduzir|reduza|expandir|expanda)\\b)';
export function splitInstructions(line){
 // Do not detach the verb from its negation, or a requirement from "sem".
 const parts=line.split(/;|(?<=\S)\s+(?=sem\s+(?:alterar|mudar|remover|perder|publicar|usar|mexer)\b)|(?<=[.!?])\s+(?=\p{Lu})/u);
 return parts.flatMap(part=>part.split(/(?:,\s*|\s+)(?:e |mas )?(?:depois|em seguida|ent[aã]o)\s*,?\s+/iu)
  .flatMap(s=>s.split(new RegExp('(?:,\\s*(?:e |mas )?|\\s+(?:e |mas ))(?='+directive+')','iu'))));
}
const techIds=['native-rust','native-cpp','java','web','godot','python','csharp'];
export function planScope(clauses,subjects){
 const conflicts=[],questions=[],targets=[],limits=[],options=[],steps=[];
 const explicit=clauses.filter(c=>!c.flags.includes('restrição a revisar')&&!c.flags.includes('condição ou alternativa a esclarecer'));
 const has=id=>explicit.some(c=>c.tags.includes(id));
 const technology=subjects.filter(s=>techIds.includes(s.id)&&has(s.id));
 const refs=rows=>rows.map(c=>c.id);
 const conflict=(subject,ids,message)=>conflicts.push({subject,refs:[...new Set(ids)],message});
 const subject=id=>subjects.find(s=>s.id===id);
 for(const c of clauses){
  const q=fold(c.text);
  if(c.flags.includes('restrição a revisar'))limits.push(c.id);
  if(c.flags.includes('condição ou alternativa a esclarecer'))options.push(c.id);
  if(!explicit.includes(c))continue;
  for(const m of q.matchAll(/\b(meta(?: de)?|alvo(?: de)?|no minimo|minimo(?: de)?|pelo menos|no maximo|maximo(?: de)?|ate|limite(?: de)?|exatamente)\s*[:=]?\s*(\d{1,6}(?:[.,]\d+)?)\s*(fps|ms|mib|mb|gib|gb)\b/g)){
   const value=Number(m[2].replace(',','.')),unit=m[3];
   const relation=/minimo|menos/.test(m[1])?'min':/maximo|ate|limite/.test(m[1])?'max':'goal';
   targets.push({ref:c.id,value,unit,relation});
  }
 }
 for(const unit of new Set(targets.map(t=>t.unit))){
  const rows=targets.filter(t=>t.unit===unit);
  const lower=Math.max(...rows.filter(t=>t.relation!=='max').map(t=>t.value));
  const upper=Math.min(...rows.filter(t=>t.relation!=='min').map(t=>t.value));
  if(lower>upper)conflict('metric-'+unit,rows.map(t=>t.ref),'Valores de '+unit.toUpperCase()+' potencialmente incompatíveis. Qual vale para cada cenário?');
 }
 for(const s of subjects){
  const rows=clauses.filter(c=>c.tags.includes(s.id));
  const restricted=rows.filter(c=>limits.includes(c.id));
  const active=rows.filter(c=>explicit.includes(c)&&c.status==='pedido candidato');
  if(!restricted.length||!active.length||['game','site'].includes(s.id))continue;
  const negative=restricted.filter(c=>/\b(nao|nunca|nem|sem|proibido|evitar)\b/.test(fold(c.text)));
  if(negative.length||active.some(c=>/\b(remov|apag|exclu|substitu)/.test(fold(c.text))))
   conflict(s.id,refs([...restricted,...active]),'Confirme o que pode mudar em '+s.label+'. Há um pedido e uma restrição no mesmo tema.');
 }
 const alternatives=subjects.filter(s=>techIds.includes(s.id)&&s.refs.some(id=>options.includes(id)));
 if(technology.length>1||alternatives.length>1){
  const group=[...new Set([...technology,...alternatives])];
  conflict('technology',group.flatMap(s=>s.refs),'Como dividir o trabalho entre '+group.map(s=>s.label).join(' e ')+' ou qual tecnologia escolher?');
 }
 const text=fold(explicit.map(c=>c.text).join(' '));
 const publication=clauses.filter(c=>c.tags.includes('publish'));
 const blocked=publication.some(c=>limits.includes(c.id));
 const requested=publication.some(c=>explicit.includes(c)&&/\b(publicar|publique|deploy|publicacao)\b/.test(fold(c.text)));
 const release=blocked?'excluída':requested?'revisar separadamente':'não solicitada';
 const add=(id,title,acceptance,source=[])=>{
  const prev=steps.at(-1);
  steps.push({id,title,acceptance,refs:source,dependsOn:prev?[prev.id]:[]});
 };
 if(!technology.length&&alternatives.length<2)questions.push('Qual linguagem ou motor usa o projeto?');
 if(!has('site')&&!/\b(windows|android|ios|navegador|web|linux|macos|celular|mobile|r36s|desktop|pc|exe|apk)\b/.test(text))questions.push('Em qual dispositivo ou sistema o resultado deve funcionar?');
 if(has('performance')&&!targets.some(t=>t.unit==='fps'||t.unit==='ms'))
  questions.push(/\b(cena|cenario|trajeto|rota)\b/.test(text)?'Qual meta de desempenho devemos medir?':'Qual meta de desempenho e em qual cena devemos medir?');
 if(has('bug')&&!/\b(ao |quando |passos |reproduzir |log |mensagem )/.test(text))questions.push('Quais passos reproduzem a falha e qual era o resultado esperado?');
 if(!explicit.some(c=>c.status==='pedido candidato'&&c.tags.some(id=>id!=='publish')))questions.push('Qual mudança concreta deve ser implementada?');
 const openOptions=options.filter(id=>alternatives.length<2||!alternatives.some(s=>s.refs.includes(id)));
 if(openOptions.length)questions.push('Quais alternativas ou condições devem valer em '+openOptions.join(', ')+'?');
 if(clauses.some(c=>!c.tags.length&&c.status==='revisar'&&!limits.includes(c.id)&&!options.includes(c.id)&&!targets.some(t=>t.ref===c.id)))
  questions.push('Como interpretar os trechos sem tema reconhecido?');
 add('scope','Revisar escopo e restrições','Registrar o objetivo e confirmar as decisões pendentes.',[...limits,...options]);
 const technical=technology.filter(s=>!conflicts.some(item=>item.refs.some(id=>s.refs.includes(id)))).map(s=>s.label).join(' + ');
 add('baseline','Verificar o estado inicial'+(technical?' em '+technical:''),has('performance')?'Gravar tempo de quadro e memória na mesma cena antes das alterações.':'Registrar a revisão do projeto e reproduzir o comportamento atual.',technology.flatMap(s=>s.refs));
 for(const c of explicit){
  if(c.status!=='pedido candidato')continue;
  const topics=c.tags.filter(id=>!['test','publish'].includes(id));
  if(!topics.length||/^(?:testar|teste|validar|valide|publique|publicar)\b/.test(fold(c.text)))continue;
  const checks=topics.filter(id=>!techIds.includes(id)&&!id.startsWith('platform-'));
  if(conflicts.some(item=>item.refs.includes(c.id)))continue;
  add('task-'+c.id,c.text,(checks.length?checks:topics).map(id=>subject(id).acceptance).join(' '),[c.id]);
 }
 add('check','Testar o conjunto e conferir as restrições',targets.length?'Medir e comparar com as metas citadas. Registrar falhas e condições de teste.':'Repetir o cenário inicial e verificar regressões.',[...new Set([...refs(explicit.filter(c=>c.tags.includes('test'))),...limits,...targets.map(t=>t.ref)])]);
 if(requested&&!blocked)add('release','Revisar a publicação separadamente','Conferir evidências e autorização antes de qualquer envio.',refs(publication));
 return {conflicts,questions,targets,limits,options,steps,release};
}

export function describeScope(plan,short=false){
 const excerpt=(text,n)=>text.length>n?text.slice(0,n-1)+'…':text;
 const lines=['Rascunho de programação · '+plan.steps.length+' etapas · publicação '+plan.release];
 const rows=(title,items,limit)=>{
  if(!items.length)return;
  lines.push('',title,...items.slice(0,limit));
  if(items.length>limit)lines.push('Mais '+(items.length-limit)+' no painel.');
 };
 const byRef=id=>plan.clauses.find(c=>c.id===id).text;
 rows('Decisões pendentes',plan.conflicts.map(c=>'• '+c.message+' ('+c.refs.join(', ')+')'),short?3:120);
 rows('Informações que faltam',plan.questions.map(q=>'• '+q),short?4:120);
 rows('Preservar ou evitar',plan.restrictions.map(id=>'• '+excerpt(byRef(id),short?100:500)),short?3:120);
 rows('Alternativas',plan.alternatives.map(id=>'• '+excerpt(byRef(id),short?100:500)),short?2:120);
 rows('Metas declaradas',plan.targets.map(t=>'• '+({goal:'Alvo',min:'Mínimo',max:'Máximo'})[t.relation]+' '+t.value+' '+t.unit.toUpperCase()+' ('+t.ref+')'),short?3:120);
 rows('Ordem sugerida',plan.steps.map((s,i)=>(i+1)+'. '+excerpt(s.title,short?125:500)+(short?'':'\n   '+s.acceptance)),short?7:125);
 const footer='Apenas planejamento. Nenhum código executado ou publicado.';
 return excerpt(lines.join('\n'),short?2850:50000)+'\n\n'+footer;
}

// Preserve the planner's four-column format; never inject an extra task via a title.
export function trackingDraft(plan){
 if(plan.steps.length>30)throw Error('Divida o pedido em planos com até 30 etapas.');
 const clean=s=>s.replace(/[|\r\n]/g,' ').replace(/\s+/g,' ').trim();
 const tasks=plan.steps.map(step=>{
  const title=clean(step.title);
  if(title.length>240)throw Error('Resuma a etapa '+step.id+' em até 240 caracteres antes de transferir.');
  return {id:step.id,title,priority:step.id==='scope'?5:3,deps:step.dependsOn.slice()};
 });
 const goal=clean(plan.steps.find(s=>s.id.startsWith('task-'))?.title||'Revisar o pedido de programação');
 const pending=[...plan.conflicts.map(c=>c.message),...plan.questions];
 const disputed=new Set(plan.conflicts.flatMap(c=>c.refs));
 const limits=plan.clauses.filter(c=>plan.restrictions.includes(c.id)).map(c=>c.text);
 const targets=plan.targets.map(t=>'Meta a confirmar · '+({min:'mínimo',max:'máximo',goal:'alvo'})[t.relation]+' '+t.value+' '+t.unit.toUpperCase());
 const unresolved=plan.clauses.filter(c=>plan.alternatives.includes(c.id)||disputed.has(c.id)&&!plan.restrictions.includes(c.id)||plan.unclassified.includes(c.id)&&!plan.restrictions.includes(c.id)&&!plan.targets.some(t=>t.ref===c.id)).map(c=>c.text);
 const preflight=[...new Set([...pending,...limits,...unresolved,...targets].map(clean))];
 if(preflight.length+tasks.length>30||preflight.some(t=>t.length>225))throw Error('Resuma as pendências e restrições antes de transferir ao painel de 30 tarefas.');
 const checks=preflight.map((title,i)=>({id:'review-'+(i+1),title:'Revisar · '+title,priority:5,deps:['scope']}));
 if(checks.length)tasks[1].deps=checks.map(s=>s.id);
 tasks.splice(1,0,...checks);
 return {goal,tasks};
}
