import {transcript,voiceOptions,speechChunks} from './voice.js';
export function mountVoice({isBusy=()=>false}={}){
 const $=id=>document.getElementById(id),status=s=>$('voice-status').textContent=s,Recognition=window.SpeechRecognition||window.webkitSpeechRecognition,synth=window.speechSynthesis;
 let active=null,utterance=null,voices=[],consent=false,mode=false,speechGeneration=0;
 const supported=!!synth&&!!window.SpeechSynthesisUtterance;
 function controls(){const busy=isBusy();$('voice-listen').disabled=!Recognition||!!active||busy;$('voice-stop').disabled=!active&&!utterance;$('voice-speak').disabled=!supported||!!active||busy;}
 function refresh(){voices=voiceOptions(synth?.getVoices()||[]);const select=$('voice-select'),old=select.value;select.replaceChildren(new Option('Padrão em português',''));voices.forEach((v,i)=>select.add(new Option(v.name+' ('+v.lang+')',String(i))));if([...select.options].some(o=>o.value===old))select.value=old;}
 function stop(){speechGeneration++;const r=active;active=null;if(r)try{r.abort();}catch{}utterance=null;synth?.cancel();status('Microfone desligado.');controls();}
 function speak(text){if(!supported||active)return;const parts=speechChunks(text);if(!parts.length){status('Nenhuma resposta para ler.');return;}speechGeneration++;const gen=speechGeneration;utterance=null;synth.cancel();
 const next=i=>{if(gen!==speechGeneration||active)return;if(i>=parts.length){utterance=null;status('Pronto. Toque no microfone para continuar.');controls();return;}const u=new SpeechSynthesisUtterance(parts[i]);utterance=u;u.lang='pt-BR';const v=$('voice-select').value;if(v!==''&&voices[Number(v)])u.voice=voices[Number(v)];u.rate=Number($('voice-rate').value);u.onstart=()=>{if(gen===speechGeneration&&utterance===u){status('Falando...');controls();}};u.onend=()=>{if(gen===speechGeneration&&utterance===u){utterance=null;next(i+1);}};u.onerror=()=>{if(gen===speechGeneration&&utterance===u){utterance=null;status('Leitura interrompida.');controls();}};try{synth.speak(u);controls();}catch(e){utterance=null;status(e.message);controls();}};next(0);}

 function setMode(v){mode=v;$('voice-panel').hidden=!mode;$('chat-voice-mode').setAttribute('aria-pressed',String(mode));$('voice-auto-reply').checked=mode&&supported;if(!mode){$('voice-auto-send').checked=false;stop();}}
 $('chat-voice-mode').onclick=()=>setMode(!mode);
 $('voice-close').onclick=()=>setMode(false);
 refresh();synth?.addEventListener('voiceschanged',refresh);controls();
 if(!Recognition)status('Reconhecimento indisponível neste navegador. Use texto ou teclado por voz.');
 $('voice-listen').onclick=()=>{if(active||isBusy()||!Recognition)return;if(!consent){if(!confirm('Permitir reconhecimento de fala? O navegador pode enviar áudio ao seu serviço de reconhecimento.'))return;consent=true;}if($('message').value.trim()&&!confirm('Substituir o rascunho atual pela transcrição?'))return;
 stop();const r=new Recognition();active=r;let captured='',initial=$('message').value;r.lang='pt-BR';r.continuous=false;r.interimResults=false;controls();status('Solicitando microfone...');
 r.onstart=()=>{if(active===r)status('Escutando...');};
 r.onresult=e=>{if(active!==r)return;const t=transcript(e);if(t)captured=t;};
 r.onerror=e=>{if(active===r){captured='';status('Reconhecimento: '+e.error);}};
 r.onend=()=>{if(active!==r)return;active=null;controls();if(captured&&$('message').value===initial&&!isBusy()){$('message').value=captured;status('Fala transcrita. Revise e pressione Enviar.');if(mode&&$('voice-auto-send').checked){status('Enviando transcrição...');$('chat').requestSubmit();}}else if(captured){status('Rascunho mudou; transcrição não substituída.');}else if($('voice-status').textContent==='Escutando...')status('Escuta encerrada.');};
 try{r.start();}catch(e){active=null;controls();status(e.message);}};
 $('voice-auto-send').onchange=()=>{if($('voice-auto-send').checked&&!confirm('Enviar a transcrição final automaticamente enquanto o modo de voz estiver aberto? Ações que exigem aprovação continuam protegidas.'))$('voice-auto-send').checked=false;};
 $('voice-stop').onclick=stop;
 $('voice-speak').onclick=()=>speak($('chat-result').textContent);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});window.addEventListener('pagehide',stop);
 const section=$('chat').closest('section');new MutationObserver(()=>{if(section.hidden)stop();}).observe(section,{attributes:true,attributeFilter:['hidden']});
 return {onReply(text){if(mode&&$('voice-auto-reply').checked&&!section.hidden&&!document.hidden)speak(text);},beforeSend(){stop();},stop,refresh:controls};
}
