import {transcript,voiceOptions,spokenText} from './voice.js';
export function mountVoice(){
 const $=id=>document.getElementById(id),status=s=>$('voice-status').textContent=s;
 const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition,synth=window.speechSynthesis;
 let active=null,voices=[];
 function refresh(){voices=voiceOptions(synth?.getVoices()||[]);const select=$('voice-select'),old=select.value;select.replaceChildren(new Option('Padrão em português',''));voices.forEach((v,i)=>select.add(new Option(v.name+' ('+v.lang+')',String(i))));if([...select.options].some(o=>o.value===old))select.value=old;}
 refresh();synth?.addEventListener('voiceschanged',refresh);
 $('voice-listen').disabled=!Recognition;$('voice-speak').disabled=!synth||!window.SpeechSynthesisUtterance;
 if(!Recognition)status('Reconhecimento indisponível neste navegador. Use texto.');
 $('voice-listen').onclick=()=>{if(active)return;if(!confirm('Permitir reconhecimento de fala? O navegador pode enviar áudio ao seu serviço de reconhecimento.'))return;synth?.cancel();const r=new Recognition();active=r;r.lang='pt-BR';r.continuous=false;r.interimResults=false;$('voice-listen').disabled=true;$('voice-stop').disabled=false;status('Solicitando microfone...');
 r.onstart=()=>status('Escutando...');
 r.onresult=e=>{if(active!==r)return;const t=transcript(e);if(t){$('message').value=t;status('Fala transcrita. Revise e pressione Enviar.');}};
 r.onerror=e=>status('Reconhecimento: '+e.error);
 r.onend=()=>{if(active===r){active=null;$('voice-listen').disabled=false;$('voice-stop').disabled=true;if($('voice-status').textContent==='Escutando...')status('Escuta encerrada.');}};
 try{r.start();}catch(e){active=null;$('voice-listen').disabled=false;$('voice-stop').disabled=true;status(e.message);}
 };
 $('voice-stop').onclick=()=>{if(active){const r=active;active=null;r.abort();$('voice-listen').disabled=!Recognition;$('voice-stop').disabled=true;status('Escuta cancelada.');}synth?.cancel();};
 $('voice-speak').onclick=()=>{if(!synth||active)return;const text=spokenText($('chat-result').textContent);if(!text){status('Nenhuma resposta para ler.');return;}synth.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='pt-BR';const choice=$('voice-select').value;if(choice!==''&&voices[Number(choice)])u.voice=voices[Number(choice)];u.rate=Number($('voice-rate').value);u.onstart=()=>{$('voice-stop').disabled=false;status('Falando...');};u.onend=()=>{$('voice-stop').disabled=!active;status('Leitura concluída.');};u.onerror=()=>{$('voice-stop').disabled=!active;status('Leitura interrompida.');};synth.speak(u);};
 window.addEventListener('pagehide',()=>{active?.abort();synth?.cancel();});
}
