// CP6: explicit local generation, isolated from Jarvis tools, knowledge and training.
export const MODEL_ID='Qwen2.5-0.5B-Instruct-q4f32_1-MLC';
export const RUNTIME_URL='https://cdn.jsdelivr.net/npm/@mlc-ai/web-llm@0.2.89/+esm';
export const MAX_PROMPT=1000,MAX_OUTPUT=1800;
const SYSTEM='Você é o modo experimental de conversa do Jarvis. Responda em português brasileiro, de forma breve e clara. Não tem acesso a arquivos, ferramentas, internet, memória persistente ou permissões. Não alegue ter executado ações. Se não souber, diga que não sabe. Não invente fontes. Seu texto é uma sugestão não verificada.';
export function generationRequest(input){
 if(typeof input!=='string')return null;
 const match=input.trim().match(/^(?:jarvis[, ]+)?(?:gerar resposta|conversa generativa)\s*:\s*([^]*)$/i);
 return match?{prompt:match[1].trim()}:null;
}
export function buildMessages(prompt,history=[]){
 if(typeof prompt!=='string'||!prompt.trim()||prompt.length>MAX_PROMPT||prompt.includes('\0'))throw Error('Escreva uma pergunta de 1 a 1000 caracteres.');
 if(!Array.isArray(history)||history.length>2)throw Error('Contexto experimental inválido.');
 const messages=[{role:'system',content:SYSTEM}];
 for(const t of history){
  if(typeof t?.prompt!=='string'||typeof t?.answer!=='string'||t.prompt.length>MAX_PROMPT||t.answer.length>MAX_OUTPUT)throw Error('Turno experimental inválido.');
  messages.push({role:'user',content:t.prompt.slice(0,500)},{role:'assistant',content:t.answer.slice(0,500)});
 }
 messages.push({role:'user',content:prompt.trim()});return messages;
}
export function formatGenerated(text){
 if(typeof text!=='string'||!text.trim())throw Error('O modelo não produziu texto.');
 return 'Resposta generativa experimental (Qwen local, não verificada):\n\n'+text.trim().slice(0,MAX_OUTPUT);
}
export function createGenerator({loadRuntime,checkGPU=async()=>true}){
 let engine=null;
 return {
 async load(progress=()=>{}){
  if(engine)return;
  if(!await checkGPU())throw Error('WebGPU indisponível ou sem adaptador compatível.');
  const runtime=await loadRuntime();
  if(!runtime.prebuiltAppConfig?.model_list?.some(m=>m.model_id===MODEL_ID))throw Error('Modelo não disponível nesta versão do runtime.');
  engine=await runtime.CreateMLCEngine(MODEL_ID,{initProgressCallback:p=>progress(String(p.text||'Carregando modelo').slice(0,250))});
 },
 async generate(prompt,history=[]){
  if(!engine)throw Error('Carregue o modelo experimental primeiro.');
  const messages=buildMessages(prompt,history);
  const r=await engine.chat.completions.create({messages,max_tokens:192,temperature:0.5,top_p:0.9,stream:false});
  const text=r?.choices?.[0]?.message?.content;
  if(typeof text!=='string'||!text.trim())throw Error('O modelo não produziu texto.');
  return text.trim().slice(0,MAX_OUTPUT);
 }
 };
}
