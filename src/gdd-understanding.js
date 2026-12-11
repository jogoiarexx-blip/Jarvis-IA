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
const MAX_ROWS=180,MAX_SOURCE=100000;
export function analyzeGdd(source,{name='GDD.md',revision=''}={}){
 if(typeof source!=='string'||!source.trim()||source.length>MAX_SOURCE||source.includes('\0'))throw Error('GDD vazio ou acima de 100 mil caracteres');
 if(typeof name!=='string'||!name.trim()||name.length>240||typeof revision!=='string'||revision.length>120)throw Error('Identificação inválida');
 const lines=source.split(/\r?\n/);let headings=[],fence=null,total=0,skipped=0,title='',rows=[],truncated=false;
 for(let i=0;i<lines.length;i++){
 const raw=lines[i],line=raw.trim();if(!line)continue;
 const delimiter=line.match(/^(`{3,}|~{3,})/);if(delimiter){const marker=delimiter[1];if(!fence)fence=marker;else if(marker[0]===fence[0]&&marker.length>=fence.length)fence=null;skipped++;continue;}if(fence){skipped++;continue;}
 const h=line.match(/^(#{1,6})\s+(.+)$/);if(h){const level=h[1].length,label=h[2].replace(/\s+#+$/,'').trim();if(!title&&level===1)title=label.slice(0,120);headings=headings.filter(x=>x.level<level);headings.push({level,label:label.slice(0,160)});continue;}
 if(/^[-*_]{3,}$/.test(line)||/^>/.test(line)||/^\|?\s*:?-{3,}/.test(line)){skipped++;continue;}
 const bullet=line.match(/^(?:[-*+]|\d+[.)])\s+(?:\[[ xX]\]\s+)?(.+)$/),content=bullet?bullet[1]:line;
 total++;if(rows.length>=MAX_ROWS){truncated=true;continue;}
 const section=headings.map(h=>h.label).join(' / '),nearest=headings.at(-1)?.label??'',direct=classify(content),categories=[...new Set([...direct,...classify(nearest)])];
 const n=norm(content);
 const flags=[];if(/\b(nao|sem|proibido|evitar|not|never|without)\b/.test(n))flags.push('restrição ou negação a revisar');
 if(/\b(opcional|talvez|futuramente|avaliar|possivel|a definir|tbd|optional|maybe)\b/.test(n))flags.push('opcional ou indefinido');
 if(/\?|\b(exemplo|example)\b/.test(n))flags.push('pergunta ou exemplo');
 if(content.length>600)flags.push('trecho truncado');
 rows.push({id:'GDD-L'+(i+1),line:i+1,section,text:content.slice(0,600),kind:bullet?'item':'texto',categories,flags,status:'a revisar'});
 }
 const coverage=GDD_CATEGORIES.map(c=>{const matched=rows.filter(r=>r.categories.includes(c.id));return {...c,count:matched.length,refs:matched.map(r=>r.id),status:matched.length?'menção identificada':'não localizado na amostra'};});
 return {version:1,name:name.trim(),revision:revision.trim(),title:title||name.trim().replace(/\.(md|txt)$/i,'').slice(0,120),lines:lines.length,total,skipped,truncated:truncated||rows.some(r=>r.flags.includes('trecho truncado')),rows,coverage,warning:'Extração por seções e vocabulário, não compreensão semântica geral. Menções não confirmam requisitos ou implementação. Ausência na amostra não prova ausência no GDD. Revise restrições, exemplos, ambiguidades e cobertura.'};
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
export function formatGdd(r){return ['GDD: '+r.title,'Linhas: '+r.lines+' | Trechos: '+r.rows.length+'/'+r.total,'Cobertura de temas (não completude):',...r.coverage.map(c=>c.label+' — '+c.status+' ('+c.count+')'),'Trechos com sinalizações: '+r.rows.filter(x=>x.flags.length).length,r.truncated?'Cobertura parcial: limites de extração atingidos.':'',r.warning].filter(Boolean).join('\n');}
