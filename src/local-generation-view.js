import {createLocalSession} from './local-generation-session.js';
export function mountLocalGeneration(){
 const host=document.getElementById('learning-gaps'),el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n;};
 const panel=el('details'),title=el('summary','Conversa generativa local (experimental)');panel.className='chat-library';panel.id='local-generation';
 const help=el('p','Qwen2.5 0,5B quantizado em 4 bits. Requer WebGPU e cerca de 1 GB de VRAM estimada, além de memória livre. O primeiro carregamento baixa centenas de MB do runtime e modelo externos; pode usar cache do navegador. Sem API paga. O modo normal permanece independente.');
 const instruction=el('p','Depois de carregar, use no chat: gerar resposta: sua pergunta. Somente essa pergunta e os últimos dois turnos generativos são enviados ao Worker local; não envia histórico geral nem ferramentas. Respostas podem estar erradas e não são ensinadas automaticamente. Use gerar resposta com fontes: sua pergunta para recuperar material didático público local; dados da memória pessoal nunca são enviados nesse modo.');
 const load=el('button','Carregar modelo local'),stop=el('button','Cancelar / descarregar'),status=el('p','Desativado. Nenhum download iniciado.');
 load.type=stop.type='button';load.id='local-gen-load';stop.id='local-gen-stop';status.id='local-gen-status';status.setAttribute('aria-live','polite');stop.disabled=true;
 const session=createLocalSession({makeWorker:()=>new Worker(new URL('./local-generation-worker.js',import.meta.url),{type:'module'}),onState(s,text){status.textContent=text;load.disabled=s!=='idle';stop.disabled=s==='idle';}});
 load.onclick=async()=>{
  if(!navigator.gpu){status.textContent='WebGPU indisponível. Continue usando o modo normal.';return;}
  if(!confirm('Baixar runtime WebLLM 0.2.89 via CDN e modelo Qwen externo (centenas de MB)? A geração é local, mas o código externo deve ser confiável. Pode ocupar memória e armazenamento.'))return;
  try{await session.load();}catch(e){status.textContent='Modo indisponível: '+e.message;}
 };
 stop.onclick=()=>session.dispose('Modelo descarregado; cache de download pode permanecer no navegador.');
 panel.append(title,help,instruction,load,stop,status);host.after(panel);
 return {get ready(){return session.state==='ready';},generateGrounded:(prompt,evidence)=>session.generateGrounded(prompt,evidence),generate:prompt=>session.generate(prompt),resetContext:()=>session.resetContext()};
}
