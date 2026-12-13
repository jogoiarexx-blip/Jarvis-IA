// Evidence review before composition. Exact contradictions only, no truth classifier.
const clean=s=>typeof s==='string'?s.trim():'';
const key=s=>clean(s).normalize('NFC').toLocaleLowerCase('pt-BR').replace(/\s+/g,' ').replace(/[.!?]+$/,'').trim();
function signed(s){
 const t=key(s),m=t.match(/^(?:não|nao)(?:\s*:\s*|\s+)(.+)$/);
 return m?{atom:key(m[1]),negative:true}:{atom:t,negative:false};
}
export function reviewEvidence({facts=[],memoryFacts=[],project=null,technical=[],documents=[],reviewed='',multimodal=''}={}){
 if(!Array.isArray(facts)||!Array.isArray(memoryFacts)||memoryFacts.length>2000)throw Error('Memória de revisão inválida ou acima do limite');
 const selected=new Set(facts.filter(f=>f?.source==='Fato ensinado'&&clean(f.text)).map(f=>signed(f.text).atom));
 const groups=new Map();
 for(const text of [...memoryFacts,...facts.filter(f=>f?.source==='Fato ensinado').map(f=>f.text)]){
  if(!clean(text))continue;const {atom,negative}=signed(text);if(!selected.has(atom))continue;
  if(!groups.has(atom))groups.set(atom,{yes:null,no:null});
  const row=groups.get(atom);row[negative?'no':'yes']??=text;
 }
 const conflicts=[...groups.values()].filter(x=>x.yes&&x.no);
 const blocked=new Set(conflicts.map(x=>signed(x.yes).atom));
 const safeFacts=facts.filter(f=>f?.source!=='Fato ensinado'||!blocked.has(signed(f.text).atom));
 const projectConflicts=(project?.rows||[]).filter(x=>x.conflict).length;
 const projectUnconfirmed=(project?.rows||[]).filter(x=>!x.conflict&&!['verificado pelo usuário','resolvido'].includes(x.record?.state)).length;
 const direct=technical.some(x=>x?.score>=100);
 const hasEvidence=technical.length||safeFacts.length||documents.length||clean(reviewed)||clean(multimodal)||(project?.rows||[]).length;
 const status=conflicts.length||projectConflicts?'divergente':!hasEvidence?'insuficiente':direct?'referência local':'material relacionado';
 return {status,conflicts,safeFacts,blockedFacts:facts.length-safeFacts.length,projectConflicts,projectUnconfirmed,direct,warning:'Revisão estrutural de evidências locais; não é verificação factual externa.'};
}
export function formatEvidenceReview(r){
 const lines=[];
 if(r.conflicts.length){
  lines.push('Divergência explícita na memória (não resolvida):\n'+r.conflicts.slice(0,3).map(c=>'• '+c.yes.slice(0,160)+' / '+c.no.slice(0,160)).join('\n'));
  if(r.conflicts.length>3)lines.push('Outras divergências não exibidas: '+(r.conflicts.length-3)+'.');
  lines.push('Afirmações conflitantes foram retiradas dos blocos de conhecimento; não assumo qual afirmação é verdadeira.');
 }
 if(r.projectConflicts)lines.push('Registros do projeto em conflito: '+r.projectConflicts+'. Não os trate como conclusão confirmada.');
 if(r.projectUnconfirmed)lines.push('Registros do projeto sem verificação ou resolução declarada: '+r.projectUnconfirmed+'.');
 if(r.status==='material relacionado')lines.push('Autocrítica: encontrei material relacionado, mas não uma referência técnica de conceito exato. A correspondência não comprova a resposta.');
 return lines.join('\n');
}
