// CP76: traceable GDD extraction and draft planning; no free-form generation or implementation claims.
import {makePlan,formatTaskDraft} from './dynamic-plan.js';
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const catalog=[
 ['concept','Conceito e público',/\b(conceito|visao|premissa|genero|publico|plataforma|objetivo do jogo|concept|overview|genre|platform)\b/],
 ['gameplay','Gameplay e controles',/\b(gameplay|jogabilidade|controles?|movimentacao|core loop|mecanicas?|combate|combat|movement|controls)\b/],
 ['world','Mundo, mapas e fases',/\b(mundo|mapas?|fases?|niveis|cenarios?|biomas?|world|maps?|levels?)\b/],
 ['missions','Missões e narrativa',/\b(missoes?|narrativa|historia|campanha|objetivos?|quests?|story|campaign|missions?)\b/],
 ['progress','Progressão e economia',/\b(progressao|evolucao|economia|dinheiro|inventario|crafting|habilidades|recompensas|progression|economy|inventory)\b/],
 ['ai','Personagens e IA',/\b(personagens?|inimigos?|bots?|npc[s]?|criaturas|inteligencia artificial|ia|characters?|enemies|enemy|ai)\b/],
 ['ui','Interface e acessibilidade',/\b(interface|hud|menus?|acessibilidade|ui|ux|accessibility)\b/],
 ['art','Arte e áudio',/\b(arte|graficos|visual|animacoes?|audio|som|musica|texturas?|art|sound|animation)\b/],
 ['tech','Tecnologia e desempenho',/\b(tecnologia|engine|motor|desempenho|otimizacao|fps|lod|memoria|three\.js|performance|hardware|tecnico)\b/],
 ['qa','Testes e critérios de aceite',/\b(testes?|validacao|criterios? de aceite|criterios? de aprovacao|qa|acceptance|testing)\b/],
 ['network','Multiplayer e rede',/\b(multiplayer|rede|p2p|online|cooperativo|network|coop)\b/]
];
export const GDD_CATEGORIES=Object.freeze(catalog.map(([id,label])=>Object.freeze({id,label})));
const classify=s=>catalog.filter(x=>x[2].test(norm(s))).map(x=>x[0]);
const MAX_ROWS=180,MAX_SOURCE=100000,MAX_SECTIONS=120,MAX_REFS=180;
export function analyzeGdd(source,{name='GDD.md',revision=''}={}){
 if(typeof source!=='string'||!source.trim()||source.length>MAX_SOURCE||source.includes('\0'))throw Error('GDD vazio ou acima de 100 mil caracteres');
 if(typeof name!=='string'||!name.trim()||name.length>240||typeof revision!=='string'||revision.length>120)throw Error('Identificação inválida');
 const lines=source.split(/\r?\n/);let headings=[],fence=null,total=0,skipped=0,title='',rows=[],truncated=false,flagged=0,longRows=0;
 const first=[],tail=[],sectionFirst=new Map(),firstCategory=new Map(),lastCategory=new Map(),firstFlag=new Map(),lastFlag=new Map(),sections=new Map();let omittedSectionRows=0;
 const counts=new Map(GDD_CATEGORIES.map(c=>[c.id,{count:0,refs:[]}])) ;
 for(let i=0;i<lines.length;i++){
 const raw=lines[i],line=raw.trim();if(!line)continue;
 const delimiter=line.match(/^(`{3,}|~{3,})/);if(delimiter){const marker=delimiter[1];if(!fence)fence=marker;else if(marker[0]===fence[0]&&marker.length>=fence.length)fence=null;skipped++;continue;}if(fence){skipped++;continue;}
 const h=line.match(/^(#{1,6})\s+(.+)$/);if(h){const level=h[1].length,label=h[2].replace(/\s+#+$/,'').trim();if(!title&&level===1)title=label.slice(0,120);headings=headings.filter(x=>x.level<level);headings.push({level,label:label.slice(0,160)});continue;}
 if(/^[-*_]{3,}$/.test(line)||/^>/.test(line)||/^\|?\s*:?-{3,}/.test(line)){skipped++;continue;}
 const bullet=line.match(/^(?:[-*+]|\d+[.)])\s+(?:\[[ xX]\]\s+)?(.+)$/),content=bullet?bullet[1]:line;
 total++;
 const section=headings.map(h=>h.label).join(' / '),nearest=headings.at(-1)?.label??'',direct=classify(content),categories=[...new Set([...direct,...classify(nearest)])];
 const n=norm(content);
 const flags=[];if(/\b(nao|sem|proibido|evitar|not|never|without)\b/.test(n))flags.push('restrição ou negação a revisar');
 if(/\b(opcional|talvez|futuramente|avaliar|possivel|a definir|tbd|optional|maybe)\b/.test(n))flags.push('opcional ou indefinido');
 if(/\?|\b(exemplo|example)\b/.test(n))flags.push('pergunta ou exemplo');
 if(content.length>600)flags.push('trecho truncado');
 const row={id:'GDD-L'+(i+1),line:i+1,section,text:content.slice(0,600),kind:bullet?'item':'texto',categories,flags,status:'a revisar'};
 if(flags.length)flagged++;if(content.length>600)longRows++;
 if(first.length<MAX_ROWS)first.push(row);tail.push(row);if(tail.length>45)tail.shift();
 for(const id of categories){const count=counts.get(id);count.count++;if(count.refs.length<MAX_REFS)count.refs.push(row.id);if(!firstCategory.has(id))firstCategory.set(id,row);lastCategory.set(id,row);}
 for(const flag of flags){if(!firstFlag.has(flag))firstFlag.set(flag,row);lastFlag.set(flag,row);}
 const sectionKey=section||'(sem seção)';
 if(!sections.has(sectionKey)&&sections.size<MAX_SECTIONS){sections.set(sectionKey,{section:sectionKey,firstLine:i+1,lastLine:i+1,count:0,flagged:0,categories:[]});sectionFirst.set(sectionKey,row);}
 const sec=sections.get(sectionKey);if(sec){sec.count++;sec.lastLine=i+1;if(flags.length)sec.flagged++;for(const id of categories)if(!sec.categories.includes(id))sec.categories.push(id);}else omittedSectionRows++;
 
 }
 // Keep all original rows for small inputs. For large inputs retain head, late evidence,
 // category/flag representatives and section starters; never mistake the sample for scan coverage.
 if(total<=MAX_ROWS)rows=first;
 else{const sample=new Map();for(const row of [...first.slice(0,60),...firstCategory.values(),...lastCategory.values(),...firstFlag.values(),...lastFlag.values(),...tail,...sectionFirst.values(),...first]){if(sample.size>=MAX_ROWS)break;sample.set(row.id,row);}rows=[...sample.values()].sort((a,b)=>a.line-b.line);}
 truncated=total>rows.length||longRows>0;
 const coverage=GDD_CATEGORIES.map(c=>{const hit=counts.get(c.id),matched=rows.filter(r=>r.categories.includes(c.id));return {...c,count:hit.count,refs:matched.map(r=>r.id),sampledCount:matched.length,firstRefs:hit.refs,refsTruncated:hit.count>hit.refs.length,status:hit.count?'menção identificada':'não localizado no texto examinado'};});
 return {version:1,name:name.trim(),revision:revision.trim(),title:title||name.trim().replace(/\.(md|txt)$/i,'').slice(0,120),lines:lines.length,total,skipped,truncated,rows,coverage,scan:{examined:total,flagged,longRows,sections:[...sections.values()],omittedSectionRows,detailLimit:MAX_ROWS},warning:'Todas as linhas elegíveis foram examinadas por regras de vocabulário; os trechos exibidos são uma amostra limitada. Blocos de código e citações são excluídos. Menções não confirmam requisitos ou implementação; ausência de menção não prova ausência de requisito. Revise restrições, exemplos e ambiguidades.'};
}
export function draftGddPlan(report,selected){
 if(!report||report.version!==1||!Array.isArray(report.rows)||!Array.isArray(selected)||!selected.length||selected.length>18)throw Error('Selecione de 1 a 18 referências revisadas');
 const unique=new Set(selected);if(unique.size!==selected.length)throw Error('Referências duplicadas');
 const rows=selected.map(id=>{const r=report.rows.find(x=>x.id===id);if(!r)throw Error('Referência não encontrada');return r;});
 const tasks=[{id:'revisao',priority:5,deps:[],title:'Confirmar requisitos, restrições e critérios de aceite com o responsável'}];
 for(const r of rows)tasks.push({id:r.id,priority:3,deps:['revisao'],title:('Planejar e validar requisito da linha '+r.line+': '+r.text.replace(/[|\r\n]/g,' ')).slice(0,240)});
 tasks.push({id:'integracao',priority:5,deps:rows.map(r=>r.id),title:'Testar integração, regressões e critérios de desempenho do GDD'});
 const goal=('Desenvolver '+report.title).slice(0,500),revision=report.revision;
 // Validate graph without saving; this is a draft, not an approved active plan.
 const candidate=makePlan({goal,revision,tasks},true);
 return {goal,revision,tasks:candidate.tasks,draft:formatTaskDraft(candidate.tasks),references:rows.map(r=>({id:r.id,line:r.line,text:r.text,flags:r.flags})),warning:'Rascunho de tarefas para revisão humana. Dependências específicas ainda precisam ser definidas. Nenhum plano ativo salvo ou tarefa executada.'};
}
export function formatGdd(r){return ['GDD: '+r.title,'Linhas: '+r.lines+' | Trechos examinados: '+(r.scan?.examined??r.total)+' | Amostra detalhada: '+r.rows.length+'/'+r.total,'Cobertura de temas (menções, não completude):',...r.coverage.map(c=>c.label+' — '+c.status+' ('+c.count+')'),'Trechos com sinalizações: '+(r.scan?.flagged??r.rows.filter(x=>x.flags.length).length),r.scan?'Seções resumidas: '+r.scan.sections.length+(r.scan.omittedSectionRows?' | '+r.scan.omittedSectionRows+' trechos de outras seções incluídos apenas nos totais':''):'',r.truncated?'Cobertura parcial dos detalhes: limite de amostra ou tamanho de trecho atingido.':'',r.warning].filter(Boolean).join('\n');}

// Detailed downloadable report; retain the compact summary for existing UI consumers.
export function formatGddDetailed(r){
 const lines=[formatGdd(r),'','SEÇÕES EXAMINADAS (resumo limitado)'];
 for(const section of r.scan?.sections??[])lines.push(section.section+' | linhas '+section.firstLine+'–'+section.lastLine+' | trechos: '+section.count+' | sinalizados: '+section.flagged);
 lines.push('','AMOSTRA DETALHADA — não representa todos os requisitos');
 for(const row of r.rows){
  lines.push('',row.id+' | linha '+row.line+' | '+(row.section||'(sem seção)'),row.text,'Temas: '+(row.categories.join(', ')||'não classificados'),'Sinalizações: '+(row.flags.join('; ')||'nenhuma pela regra disponível'),'Estado: '+row.status);
 }
 lines.push('','Trechos não exibidos: '+Math.max(0,r.total-r.rows.length)+'. Revise o documento original antes de aprovar tarefas.');
 return lines.join('\n');
}

// A deterministic, review-only roadmap; lexical mentions are not confirmed requirements.
const roadmapOrder=['concept','tech','gameplay','world','ai','missions','progress','ui','art','network','unclassified','qa'];
const roadmapPriorities={concept:5,tech:5,gameplay:5,world:4,ai:4,missions:3,progress:3,ui:3,art:2,network:3,unclassified:5,qa:5};
export function draftGddRoadmap(report){
 if(!report||report.version!==1||!Array.isArray(report.rows)||!Number.isInteger(report.total)||report.total<report.rows.length)throw Error('Relatório GDD inválido');
 const groups=new Map(roadmapOrder.map(id=>[id,[]]));
 for(const row of report.rows){
  const primary=roadmapOrder.find(id=>row.categories.includes(id))||'unclassified';
  groups.get(primary).push({id:row.id,line:row.line,text:row.text,section:row.section,categories:[...row.categories],flags:[...row.flags]});
 }
 const checkpoints=[{id:'CP01',theme:'review',title:'Revisar escopo e evidências',priority:5,deps:[],references:[],criteria:['Confirmar requisitos, restrições, exemplos e itens opcionais no GDD original.','Revisar trechos não amostrados e completar dependências reais antes de implementar.'],status:'proposto'}];
 for(const theme of roadmapOrder){
  const references=groups.get(theme);if(!references.length)continue;
  const previous=checkpoints.at(-1).id,id='CP'+String(checkpoints.length+1).padStart(2,'0');
  checkpoints.push({id,theme,title:theme==='unclassified'?'Esclarecer trechos não classificados':GDD_CATEGORIES.find(c=>c.id===theme).label,priority:roadmapPriorities[theme],deps:[previous],references,criteria:['Validar cada referência com o responsável e definir testes verificáveis.','Registrar resultado esperado, evidência e decisão de aceite.'],status:'proposto'});
 }
 checkpoints.push({id:'CP'+String(checkpoints.length+1).padStart(2,'0'),theme:'integration',title:'Integração e regressões',priority:5,deps:[checkpoints.at(-1).id],references:[],criteria:['Executar testes acordados e registrar resultados na revisão correta.','Verificar desempenho no hardware-alvo e preservar funcionalidades aprovadas.'],status:'proposto'});
 return {version:1,title:report.title,revision:report.revision,examined:report.total,assigned:report.rows.length,omitted:report.total-report.rows.length,truncated:report.truncated,checkpoints,warning:'Prioridades e dependências sequenciais são propostas por regras fixas, não inferências do GDD. Cada trecho amostrado aparece uma vez; categorias secundárias são preservadas. Nenhum requisito está aprovado, nenhum plano ativo foi salvo e nenhuma implementação foi executada.'};
}
export function formatGddRoadmap(r){
 const lines=['ROADMAP PROPOSTO: '+r.title,'Trechos examinados: '+r.examined+' | atribuídos: '+r.assigned+' | não detalhados: '+r.omitted,r.warning];
 for(const cp of r.checkpoints){
  lines.push('',cp.id+' — '+cp.title+' | prioridade proposta '+cp.priority+'/5','Dependências propostas: '+(cp.deps.join(', ')||'nenhuma'),'Estado: '+cp.status);
  for(const criterion of cp.criteria)lines.push('Critério proposto: '+criterion);
  for(const ref of cp.references)lines.push(ref.id+' | linha '+ref.line+' | '+ref.text+' | temas: '+(ref.categories.join(', ')||'não classificados')+' | sinalizações: '+(ref.flags.join('; ')||'nenhuma pela regra disponível'));
 }
 return lines.join('\n');
}

// Bridge to the existing supervised task graph, without activating or storing a plan.
export function draftGddTracking(roadmap){
 if(!roadmap||roadmap.version!==1||!Array.isArray(roadmap.checkpoints)||!roadmap.checkpoints.length||roadmap.checkpoints.length>30||typeof roadmap.title!=='string'||typeof roadmap.revision!=='string')throw Error('Roadmap inválido');
 if(roadmap.checkpoints.some(c=>c.status!=='proposto'))throw Error('Use um roadmap proposto');
 const goal=('Desenvolver '+roadmap.title).replace(/[\x00-\x1f]/g,' ').trim().slice(0,500),revision=roadmap.revision;
 const tasks=roadmap.checkpoints.map(c=>({id:c.id,priority:c.priority,deps:c.deps,title:c.title}));
 const validated=makePlan({goal,revision,tasks},true);
 const draft=formatTaskDraft(validated.tasks);
 if(draft.length>15000||validated.tasks.some(t=>/[|\r\n]/.test(t.title)))throw Error('Título incompatível com o editor');
 return {goal:validated.goal,revision:validated.revision,tasks:validated.tasks,draft,warning:'Rascunho não aprovado. Consulte o roadmap original para critérios e referências; registre evidências ao concluir ou falhar. Nenhum plano ativo alterado.'};
}
