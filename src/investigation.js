// CP67: bounded diagnostic hypotheses and test plans; no causal proof or automatic execution.
import {readLessons,recallLessons} from './lessons.js';
import {PROJECT_KEY,emptyProjects,validateProjects} from './project-memory.js';
const catalog=[
 {id:'gpu',symptom:'desempenho',title:'Limite de GPU',tests:[
 ['gpu-res','Reduza apenas a resolução mantendo a cena e as opções.','Tempo de GPU cai e FPS melhora de forma reproduzível.','Tempo de GPU e FPS permanecem semelhantes.'],
 ['gpu-time','Compare tempos de CPU e GPU por quadro na mesma carga.','GPU apresenta tempo maior que CPU no trecho lento.','CPU domina o tempo de quadro.']]},
 {id:'cpu',symptom:'desempenho',title:'Limite de CPU ou submissão de renderização',tests:[
 ['cpu-time','Compare tempos de CPU e GPU e perfil de tarefas no trecho lento.','CPU domina o tempo e um subsistema aparece no perfil.','GPU domina e CPU tem folga.'],
 ['cpu-draw','Compare agrupamento por setor/material com baseline e mesma visibilidade.','Tempo de CPU ou draw calls cai, com ganho reproduzível.','Tempo de CPU permanece semelhante.']]},
 {id:'stream',symptom:'desempenho',title:'Streaming de assets ou pressão de memória',tests:[
 ['stream-trace','Correlacione picos de frame time com carregamento, GC e uso de memória.','Picos coincidem repetidamente com carregamento ou GC.','Picos ocorrem sem eventos de carregamento ou GC.'],
 ['stream-ab','Compare cache e pré-carregamento delimitado, mantendo a mesma rota.','Picos diminuem sem piorar estabilidade ou memória.','Picos permanecem ou memória piora.']]},
 {id:'boot-assets',symptom:'inicialização',title:'Falha de dependência ou asset',tests:[
 ['boot-log','Registre a primeira exceção, requisições e caminho do asset.','Primeira falha indica dependência, MIME ou caminho ausente.','Dependências e assets necessários carregam corretamente.'],
 ['boot-fix','Corrija apenas a dependência suspeita em build de teste.','A inicialização avança de forma reproduzível.','A mesma primeira falha permanece.']]},
 {id:'boot-state',symptom:'inicialização',title:'Espera ou transição de estado bloqueada',tests:[
 ['boot-state','Registre estados, eventos e condição esperada em cada transição.','A espera fica repetidamente sem o evento ou estado esperado.','A transição ocorre corretamente antes da falha.'],
 ['boot-min','Reproduza o subsistema em teste isolado sem remover salvaguardas.','O bloqueio é reproduzido e localizado.','O subsistema conclui normalmente.']]},
 {id:'render-format',symptom:'gráficos',title:'Formato, remapeamento ou composição de textura',tests:[
 ['render-target','Compare alvos intermediários com uma referência válida.','Primeira divergência aparece em formato, canal ou composição.','Alvos suspeitos correspondem à referência.'],
 ['render-ab','Altere isoladamente a conversão suspeita em build de teste.','A divergência visual diminui sem novos erros.','A divergência permanece.']]},
 {id:'render-mesh',symptom:'gráficos',title:'Geometria, transformação ou culling',tests:[
 ['mesh-trace','Inspecione limites, índices e transformações da malha afetada.','Valores inválidos ou limites incoerentes reproduzem o defeito.','Dados da malha e transformações estão corretos.'],
 ['mesh-ab','Compare visualização da malha isolada com a cena de referência.','Defeito acompanha a malha ou transformação suspeita.','Defeito independe da malha.']]},
 {id:'input-route',symptom:'controles',title:'Roteamento ou mapeamento de entrada',tests:[
 ['input-log','Registre evento de entrada, mapeamento e estado do personagem.','Entrada chega ao sistema mas não à ação esperada, ou não é capturada.','A ação recebe os valores corretos.'],
 ['input-ab','Teste uma ação isolada com o mesmo dispositivo e mapeamento.','Falha reproduzível no mapeamento ou despacho.','A ação isolada funciona normalmente.']]},
 {id:'input-state',symptom:'controles',title:'Estado de jogo ou movimento bloqueado',tests:[
 ['state-log','Registre estado, bloqueios e vetor de movimento antes e após o update.','Entrada válida é descartada por condição ou estado.','Movimento é atualizado corretamente.'],
 ['state-repro','Reproduza a sequência de estados em teste controlado.','Bloqueio aparece na mesma transição.','A transição ocorre sem bloquear.']]},
 {id:'net-sync',symptom:'rede',title:'Divergência de estado ou ordem de mensagens',tests:[
 ['net-log','Compare IDs, sequência e estados em dois clientes de teste.','Divergência coincide com mensagens perdidas, repetidas ou fora de ordem.','Mensagens e estados relevantes coincidem.'],
 ['net-ab','Simule latência e perda controladas em ambiente de teste.','O problema reaparece sob uma condição mensurável.','O problema não acompanha essas condições.']]},
 {id:'net-delay',symptom:'rede',title:'Latência, jitter ou fila de processamento',tests:[
 ['net-time','Meça RTT, jitter, fila e tempo de processamento separadamente.','Sintoma acompanha picos de latência ou processamento.','Picos não acompanham o sintoma.'],
 ['net-control','Compare conexão local e perfil de latência controlada.','A diferença segue o perfil de latência.','A diferença permanece em ambiente local.']]}
].map(h=>Object.freeze({...h,tests:Object.freeze(h.tests.map(([id,protocol,support,against])=>Object.freeze({id,protocol,support,against})))}));
export const SYMPTOMS=Object.freeze([...new Set(catalog.map(h=>h.symptom))]);
export function hypotheses(symptom){if(!SYMPTOMS.includes(symptom))throw Error('Categoria de problema inválida');return catalog.filter(h=>h.symptom===symptom);}
const statuses=['apoia','enfraquece','inconclusivo','não testado'];
const field=(s,max,allowEmpty=false)=>{if(typeof s!=='string'||s.length>max||s.includes('\0')||(!allowEmpty&&!s.trim()))throw Error('Campo inválido');return s.trim();};
export function investigate({symptom,problem,revision='',observations={}}){
 problem=field(problem,500);revision=field(revision,120,true);const hs=hypotheses(symptom);
 if(!observations||typeof observations!=='object'||Array.isArray(observations))throw Error('Observações inválidas');
 const ids=new Set(hs.flatMap(h=>h.tests.map(t=>t.id)));
 for(const id of Object.keys(observations))if(!ids.has(id))throw Error('Teste fora da categoria');
 const rows=hs.map(h=>{
 const tests=h.tests.map(t=>{const o=Object.hasOwn(observations,t.id)?observations[t.id]:{status:'não testado',evidence:''};if(!o||!statuses.includes(o.status))throw Error('Resultado inválido');
 const evidence=field(o.evidence,500,o.status==='não testado');return {...t,status:o.status,evidence:o.status==='não testado'?'':evidence};});
 const supports=tests.filter(t=>t.status==='apoia').length,against=tests.filter(t=>t.status==='enfraquece').length,unresolved=tests.filter(t=>['não testado','inconclusivo'].includes(t.status)).length;
 const state=supports&&against?'evidência mista':supports?'apoio preliminar':against?'hipótese enfraquecida':'sem evidência conclusiva';
 return {id:h.id,title:h.title,state,supports,against,unresolved,tests};
 });
 return {symptom,problem,revision,rows,warning:'Hipóteses de diagnóstico, não causas comprovadas. Resultados declarados pelo usuário, sem execução ou alteração automática. Compare baseline e candidata no mesmo ambiente; não trate contagem de testes como probabilidade.'};
}
export function priorExperiences(storage,scope,problem,revision=''){
 let project=null;if(scope==='projeto'){const s=validateProjects(JSON.parse(storage.getItem(PROJECT_KEY)||JSON.stringify(emptyProjects())));if(!s.active)throw Error('Selecione projeto ativo');project=s.active;}else if(scope!=='geral')throw Error('Escopo inválido');
 const rows=recallLessons(readLessons(storage),project,problem);
 return rows.map(r=>({problem:r.problem,attempt:r.attempt,outcome:r.outcome,evidence:r.evidence,revision:r.revision,at:r.at,sameRevision:!!revision&&r.revision===revision}));
}
export function formatInvestigation(r,prior=[]){
 return ('Problema: '+r.problem+'\nRevisão: '+(r.revision||'não informada')+'\n\n'+r.rows.map(h=>h.title+' — '+h.state+'\n'+h.tests.map(t=>t.id+' ['+t.status+']: '+t.protocol+(t.evidence?' | Evidência: '+t.evidence:'')).join('\n')).join('\n\n')+(prior.length?'\n\nExperiências anteriores (contexto, não prova atual):\n'+prior.slice(0,4).map(x=>x.attempt+' — '+x.outcome+' | '+x.revision+(x.sameRevision?' (mesma revisão declarada)':' (comparabilidade não confirmada)')).join('\n'):'')).slice(0,3500)+'\n\n'+r.warning;
}
export function investigationRequest(input){const m=input.match(/^\s*(?:jarvis[, ]+)?investigar( do projeto)?\s*:\s*(desempenho|inicializa[cç][aã]o|gr[aá]ficos|controles|rede)\s*:\s*(.+)$/i);if(!m)return null;const s=m[2].normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace('inicializacao','inicialização').replace('graficos','gráficos');return {scope:m[1]?'projeto':'geral',symptom:s,problem:m[3].trim()};}

// Link a user-selected source file to an investigation without asserting causality.
export function patchInvestigationContext(report,scope,project,fileName){
 if(!report||!SYMPTOMS.includes(report.symptom)||!Array.isArray(report.rows)||!Array.isArray(report.prior))throw Error('Execute uma investigação primeiro');
 if(!['geral','projeto'].includes(scope)||(scope==='geral'?project!==null:typeof project!=='string'||!project))throw Error('Escopo inválido');
 if(typeof fileName!=='string'||!fileName||fileName.length>120||!/^[A-Za-z0-9_][A-Za-z0-9_.-]*\.(?:js|mjs|cjs|json)$/i.test(fileName))throw Error('Selecione um arquivo JS ou JSON suportado');
 return {scope,project,problem:field(report.problem,500),revision:field(report.revision,120,true),symptom:report.symptom,fileName,hypotheses:report.rows.map(h=>({id:h.id,state:h.state})),warning:'Arquivo selecionado pelo usuário; não comprova relação com a falha. Correções de catálogo são candidatas estáticas; teste o problema original antes de substituir.'};
}
