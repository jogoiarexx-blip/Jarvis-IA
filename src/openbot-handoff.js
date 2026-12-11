// CP82: portable, supervised agent handoff. No remote calls, execution or repository writes.
import {validPath} from './code-audit.js';
const enc=new TextEncoder();
const roles=Object.freeze({analysis:'Análise de código',repair:'Proposta de correção',optimization:'Otimização',testing:'Testes e validação'});
export const BOT_ROLES=roles;
function field(s,max,label){if(typeof s!=='string'||!s.trim()||s.includes('\0')||enc.encode(s).length>max)throw Error(label+' inválido');return s.trim();}
async function fingerprint(v,api=globalThis.crypto){if(!api?.subtle)throw Error('SHA-256 indisponível');return Array.from(new Uint8Array(await api.subtle.digest('SHA-256',enc.encode(JSON.stringify(v)))),b=>b.toString(16).padStart(2,'0')).join('');}
function uniqueList(a,max,fn,label){if(!Array.isArray(a)||!a.length||a.length>max)throw Error(label+' fora dos limites');const r=a.map(fn);if(new Set(r).size!==r.length)throw Error(label+' duplicado');return r;}
export function planBotJob(input){
 if(!input||!Object.hasOwn(roles,input.role))throw Error('Agente inválido');
 const repository=field(input.repository,200,'Repositório');if(!/^[A-Za-z0-9][A-Za-z0-9_.-]{0,99}\/[A-Za-z0-9_][A-Za-z0-9_.-]{0,99}$/.test(repository)||repository.split('/').some(x=>x==='.'||x==='..'))throw Error('Use proprietário/repositório');
 const revision=field(input.revision,40,'Revisão').toLowerCase();if(!/^[a-f0-9]{40}$/.test(revision))throw Error('Informe SHA completo da revisão base');
 const targets=uniqueList(input.targets,12,p=>validPath(field(p,240,'Caminho')),'Arquivos alvo');
 const acceptance=uniqueList(input.acceptance,8,s=>field(s,500,'Critério'),'Critérios');
 return {format:'jarvis-agent-job',version:1,policy:'REVIEW_ONLY',role:input.role,repository,revision,goal:field(input.goal,1200,'Objetivo'),targets,acceptance,restrictions:['Trabalhar somente na revisão base e nos alvos autorizados.','Não executar comandos destrutivos, compartilhar segredos, instalar dependências ou publicar/mesclar alterações.','Entregar diagnóstico ou proposta revisável; testes executados pelo agente devem conter evidência.','Pedir autorização separada para alterações fora do escopo.']};
}
export async function approveBotJob(input,expected,approved,api){if(approved!==true)throw Error('Aprovação explícita necessária');const plan=planBotJob(input);if(JSON.stringify(plan)!==JSON.stringify(expected))throw Error('Plano alterado; revise novamente');return {...plan,jobId:await fingerprint(plan,api)};}
export async function validateBotJob(job,api){if(!job||job.format!=='jarvis-agent-job'||job.version!==1||job.policy!=='REVIEW_ONLY')throw Error('Contrato de tarefa inválido');const p=planBotJob(job),id=await fingerprint(p,api);if(id!==job.jobId)throw Error('Identificador de tarefa divergente');return {...p,jobId:id};}
export function botPrompt(j){return ['Tarefa externa para agente de programação — '+roles[j.role],'Repositório: '+j.repository,'Revisão base: '+j.revision,'Objetivo: '+j.goal,'Arquivos autorizados: '+j.targets.join(', '),'Critérios: '+j.acceptance.join(' | '),...j.restrictions,'Responda no formato JSON abaixo. Informe somente evidências reais; não declare aprovação sem teste.','O campo jobId identifica a tarefa, não comprova autoria ou execução.',JSON.stringify(resultTemplate(j),null,2)].join('\n');}
export function resultTemplate(j){return {format:'jarvis-agent-result',version:1,jobId:j.jobId,repository:j.repository,revision:j.revision,status:'não executado',summary:'Descreva o trabalho realizado',files:[],checks:[]};}
export async function reviewBotResult(raw,job,api){
 const j=await validateBotJob(job,api);if(typeof raw!=='string'||enc.encode(raw).length>200000)throw Error('Resultado inválido ou acima de 200 KB');let r;try{r=JSON.parse(raw);}catch{throw Error('JSON inválido');}
 if(!r||r.format!=='jarvis-agent-result'||r.version!==1||r.jobId!==j.jobId||r.repository!==j.repository||r.revision!==j.revision)throw Error('Resultado não corresponde à tarefa/revisão');
 if(!['não executado','parcial','concluído','falhou'].includes(r.status)||!Array.isArray(r.files)||r.files.length>12||!Array.isArray(r.checks)||r.checks.length>16)throw Error('Resultado inválido');
 const seen=new Set(),files=r.files.map(f=>{const path=validPath(field(f?.path,240,'Arquivo'));if(seen.has(path)||!j.targets.includes(path))throw Error('Arquivo duplicado ou fora do escopo: '+path);seen.add(path);return {path,summary:field(f.summary,1000,'Descrição do arquivo')};});
 const names=new Set(),checks=r.checks.map(c=>{const name=field(c?.name,200,'Teste');if(names.has(name)||!['aprovado','falhou','inconclusivo','não executado'].includes(c.status))throw Error('Teste inválido ou duplicado');names.add(name);return {name,status:c.status,evidence: c.status==='não executado'&&c.evidence===''?'':field(c.evidence,1500,'Evidência')};});
 if(r.status==='não executado'&&(files.length||checks.some(c=>c.status!=='não executado')))throw Error('Resultado contraditório');
 const warnings=['Retorno externo não autenticado; nenhuma evidência reexecutada ou verificada pelo Jarvis.','Nenhum código foi aplicado, publicado ou executado.'];
 if(r.status!=='concluído'||!checks.length||checks.some(c=>c.status!=='aprovado'))warnings.push('Existem testes ausentes, falhos ou inconclusivos; revisar antes de aplicar.');
 if(j.role==='analysis'&&files.length)warnings.push('Arquivos citados são referências declaradas; nenhuma alteração confirmada.');
 return {format:'jarvis-agent-review',version:1,job:j,declaredStatus:r.status,summary:field(r.summary,4000,'Resumo'),files,checks,status:'revisão humana necessária',warnings};
}
