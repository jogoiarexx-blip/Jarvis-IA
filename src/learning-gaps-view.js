import {GAP_KEY,readGaps,setGapConsent,observeGap,removeGap,gapOverview,formatGapOverview} from './learning-gaps.js';
import {REPLY_KEY,validateReplies} from './chat-replies.js';
export function mountLearningGaps({prepareCorrection,isBusy=()=>false}){
 const host=document.getElementById('reply-list').closest('details'),el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n;};
 const panel=el('details');panel.className='chat-library';panel.id='learning-gaps';
 const summary=el('summary','Escola de aprendizado contínuo'),help=el('p','Opcional: registrar perguntas explícitas sem evidência local suficiente, até 100. Somente neste navegador. Não inclua dados pessoais ou segredos. Não salva respostas automaticamente, não altera fatos nem pesos neurais. Fila separada do histórico e do backup geral.');
 const toggle=el('input');toggle.type='checkbox';toggle.id='learning-gaps-optin';const label=el('label');label.append(toggle,document.createTextNode(' Registrar lacunas automaticamente'));
 const status=el('p'),list=el('div'),refresh=el('button','Atualizar escola'),clear=el('button','Limpar lacunas');refresh.type=clear.type='button';status.id='learning-gaps-status';status.setAttribute('aria-live','polite');list.id='learning-gaps-list';
 const overview=()=>gapOverview(readGaps(localStorage),validateReplies(JSON.parse(localStorage.getItem(REPLY_KEY)||'[]')));
 function render(){
  try{const g=overview();toggle.checked=g.enabled;status.textContent=g.pending+' pendentes · '+g.resolved+' com resposta revisada · '+g.total+'/100';list.replaceChildren();
  for(const r of g.rows){const item=el('div'),p=el('p',r.question+' — '+r.count+' ocorrência(s) · '+(r.resolved?'Resposta revisada':'Pendente')),teach=el('button',r.resolved?'Revisar novamente':'Ensinar resposta'),del=el('button','Remover lacuna');teach.type=del.type='button';
   teach.onclick=()=>{if(isBusy())return;if(document.getElementById('reply-answer').value.trim()&&!confirm('Substituir o rascunho de resposta no editor?'))return;prepareCorrection({input:r.question});};
   del.onclick=()=>{if(isBusy()||!confirm('Remover somente esta lacuna, preservando respostas ensinadas?'))return;try{localStorage.setItem(GAP_KEY,JSON.stringify(removeGap(readGaps(localStorage),r.question,true)));render();}catch(e){status.textContent=e.message;}};
   item.append(p,teach,del);list.append(item);
  }
  }catch(e){status.textContent='Escola indisponível: '+e.message;}
 }
 toggle.onchange=()=>{try{const old=readGaps(localStorage);if(isBusy()||!confirm(toggle.checked?'Registrar perguntas sem resposta suficiente neste navegador? Você pode desativar e limpar a fila a qualquer momento.':'Desativar novos registros? As lacunas existentes permanecem até serem apagadas.')){toggle.checked=old.enabled;return;}localStorage.setItem(GAP_KEY,JSON.stringify(setGapConsent(old,toggle.checked,true)));render();}catch(e){status.textContent=e.message;}};
 clear.onclick=()=>{if(isBusy()||!confirm('Apagar todas as lacunas? Respostas ensinadas serão preservadas.'))return;try{const state=readGaps(localStorage);localStorage.setItem(GAP_KEY,JSON.stringify({...state,entries:[]}));render();}catch(e){status.textContent=e.message;}};
 refresh.onclick=render;panel.ontoggle=()=>{if(panel.open)render();};
 window.addEventListener('storage',e=>{if(e.key===GAP_KEY||e.key===REPLY_KEY||e.key===null)render();});
 window.addEventListener('jarvis-replies-updated',render);
 panel.append(summary,help,label,status,refresh,clear,list);host.after(panel);render();
 return {observe(question,result){try{const old=readGaps(localStorage);if(!old.enabled)return;const next=observeGap(old,question,result,new Date().toISOString());if(JSON.stringify(next)!==JSON.stringify(old)){localStorage.setItem(GAP_KEY,JSON.stringify(next));render();}}catch(e){status.textContent='Lacuna não registrada: '+e.message;}},report(){try{return formatGapOverview(overview());}catch(e){return 'Escola indisponível: '+e.message;}}};
}
