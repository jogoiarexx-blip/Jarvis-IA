import {voiceOptions,speechChunks} from './voice.js';
import {voiceSession,canListen,countVoiceTurn,collectRecognition} from './voice-session.js';
export function mountVoice({isBusy=()=>false,onPulse=()=>{}}={}){
 const $=id=>document.getElementById(id),status=s=>$('voice-status').textContent=s,Recognition=window.SpeechRecognition||window.webkitSpeechRecognition,synth=window.speechSynthesis;
 const section=$('chat').closest('section'),supported=!!synth&&!!window.SpeechSynthesisUtterance;
 let active=null,utterance=null,voices=[],consent=false,mode=false,generation=0,session=null,sessionTimer=null,listenTimer=null,reopenTimer=null,voiceSubmitting=false,suppressReply=false;
 const attachment=()=>!$('chat-file-info').hidden;
 const visible=()=>mode&&!section.hidden&&!document.hidden;
 const eligible=()=>canListen(session,{visible:visible(),busy:isBusy(),draft:$('message').value,attachment:attachment(),enabled:$('voice-auto-send').checked&&$('voice-auto-reply').checked&&!!Recognition&&supported});
 function controls(){const busy=isBusy();$('voice-listen').disabled=!Recognition||!!active||busy;$('voice-listen').textContent=utterance?'Interromper e falar':'🎙 Falar com JARVIS';$('voice-stop').disabled=!active&&!utterance&&!session&&!busy;$('voice-speak').disabled=!supported||!!active||busy;$('voice-session-start').disabled=!Recognition||!supported||busy||!!session||!!active||!!utterance;$('voice-session-count').textContent=session?'Sessão: '+session.turns+'/'+session.maxTurns+' turnos enviados (até 90 s).':'Sessão automática desligada.';}
 function refreshVoices(){voices=voiceOptions(synth?.getVoices()||[]);const select=$('voice-select'),old=select.value;select.replaceChildren(new Option('Padrão em português',''));voices.forEach(v=>select.add(new Option(v.name+' ('+v.lang+')',v.voiceURI)));if([...select.options].some(o=>o.value===old))select.value=old;}
 function cancelMedia(){generation++;clearTimeout(listenTimer);clearTimeout(reopenTimer);listenTimer=reopenTimer=null;const r=active;active=null;if(r)try{r.abort();}catch{}utterance=null;synth?.cancel();$('voice-interim').textContent='';}
 function endSession(message='Sessão encerrada. Microfone desligado.'){const wasSession=!!session;session=null;if(wasSession)$('voice-auto-send').checked=false;clearTimeout(sessionTimer);sessionTimer=null;cancelMedia();if(isBusy())suppressReply=true;status(message);controls();}
 function stop(){endSession('Microfone desligado.');}
 function scheduleListen(){if(!eligible()){if(session)endSession('Sessão encerrada. Toque no microfone para continuar.');return;}const gen=generation;reopenTimer=setTimeout(()=>{if(gen===generation&&eligible())listen(true);else if(session)endSession();},350);}
 function speak(text,continuation=false){if(!supported||active||!visible())return;const parts=speechChunks(text);if(!parts.length){if(session)endSession('Sem resposta falada.');else status('Nenhuma resposta para ler.');return;}cancelMedia();const gen=generation;
 const next=i=>{if(gen!==generation||active||!visible())return;if(i>=parts.length){utterance=null;status('Pronto. Toque no microfone para continuar.');controls();if(continuation&&session)scheduleListen();return;}const u=new SpeechSynthesisUtterance(parts[i]);utterance=u;u.lang='pt-BR';const v=voices.find(v=>v.voiceURI===$('voice-select').value);if(v)u.voice=v;u.rate=Number($('voice-rate').value);u.onboundary=()=>{if(gen===generation&&utterance===u)onPulse();};u.onstart=()=>{if(gen===generation&&utterance===u){status('Falando...');onPulse();controls();}};u.onend=()=>{if(gen===generation&&utterance===u){utterance=null;next(i+1);}};u.onerror=()=>{if(gen===generation&&utterance===u)endSession('Leitura interrompida. Microfone desligado.');};try{synth.speak(u);controls();}catch(e){endSession('Falha de fala: '+e.message);}};next(0);}
 function listen(automatic=false){
 if(active||isBusy()||!Recognition||!visible())return;
 if(automatic&&!eligible()){endSession();return;}
 if(attachment()){endSession('Remova o anexo antes de conversar por voz.');return;}
 if(!consent){if(!confirm('Permitir reconhecimento de fala? O navegador pode enviar áudio ao serviço de reconhecimento.'))return;consent=true;}
 const initial=$('message').value;if(initial.trim()&&(automatic||!confirm('Substituir o rascunho pela transcrição final?'))){if(session)endSession('Rascunho preservado; sessão encerrada.');return;}
 cancelMedia();let r;try{r=new Recognition();}catch(e){endSession(e.message);return;}active=r;let segments=new Map(),captured='',failed=false;
 r.lang='pt-BR';r.continuous=false;r.interimResults=true;controls();status('Solicitando microfone...');
 r.onstart=()=>{if(active===r)status('Escutando...');};
 r.onresult=e=>{if(active!==r||failed)return;onPulse();const t=collectRecognition(e,segments);segments=t.segments;captured=t.final;$('voice-interim').textContent=[t.final,t.interim].filter(Boolean).join(' ');};
 r.onerror=e=>{if(active===r){failed=true;captured='';endSession('Reconhecimento: '+e.error+'. Microfone desligado.');}};
 r.onend=()=>{if(active!==r)return;active=null;clearTimeout(listenTimer);listenTimer=null;$('voice-interim').textContent='';controls();
 if(!failed&&captured&&$('message').value===initial&&!isBusy()&&visible()&&!attachment()&&(!session||Date.now()<session.deadline)){
 $('message').value=captured;status('Fala transcrita. Revise e pressione Enviar.');
 if($('voice-auto-send').checked){if(session)session=countVoiceTurn(session);voiceSubmitting=true;status('Enviando transcrição...');try{$('chat').requestSubmit();}finally{voiceSubmitting=false;}controls();}
 else if(session)endSession('Transcrição no rascunho; sessão encerrada.');
 }else endSession(captured?'Rascunho ou contexto mudou; transcrição descartada.':'Escuta encerrada sem fala final.');};
 listenTimer=setTimeout(()=>{if(active===r)endSession('Tempo de escuta atingido. Microfone desligado.');},15000);
 try{r.start();}catch(e){endSession('Não foi possível iniciar reconhecimento: '+e.message);}
 }
 function setMode(v){mode=v;$('voice-panel').hidden=!mode;$('chat-voice-mode').setAttribute('aria-pressed',String(mode));$('voice-auto-reply').checked=mode&&supported;if(!mode){$('voice-auto-send').checked=false;consent=false;stop();}controls();}
 $('chat-voice-mode').onclick=()=>setMode(!mode);$('voice-close').onclick=()=>setMode(false);
 refreshVoices();synth?.addEventListener('voiceschanged',refreshVoices);controls();
 if(!Recognition)status('Reconhecimento indisponível neste navegador. Use texto ou teclado por voz.');
 $('voice-listen').onclick=()=>{if(session)endSession('Sessão automática interrompida.');listen(false);};
 $('voice-session-start').onclick=()=>{if(!Recognition||!supported||!visible()||isBusy()||session||active||utterance)return;if($('message').value.trim()||attachment()){status('Limpe o rascunho ou remova o anexo para iniciar a sessão.');return;}if(!confirm('Iniciar até 5 turnos por voz durante 90 segundos? Após cada resposta falada, o microfone será reaberto e a transcrição final será enviada automaticamente. O navegador pode enviar áudio ao serviço de reconhecimento. Você pode parar a qualquer momento.'))return;consent=true;$('voice-auto-send').checked=$('voice-auto-reply').checked=true;session=voiceSession();sessionTimer=setTimeout(()=>endSession('Limite de 90 segundos atingido. Microfone desligado.'),90000);listen(true);};
 $('voice-auto-send').onchange=()=>{if($('voice-auto-send').checked&&!confirm('Enviar a transcrição final automaticamente enquanto o modo de voz estiver aberto? Ações que exigem aprovação continuam protegidas.'))$('voice-auto-send').checked=false;if(session&&!$('voice-auto-send').checked)endSession();};
 $('voice-auto-reply').onchange=()=>{if(session&&!$('voice-auto-reply').checked)endSession();};
 $('voice-stop').onclick=stop;
 $('voice-speak').onclick=()=>{if(session)endSession();speak($('chat-result').textContent);};
 $('message').addEventListener('input',()=>{if(session)endSession('Rascunho editado; sessão de voz encerrada.');});
 $('chat-file').addEventListener('change',()=>{if(session)endSession('Anexo selecionado; sessão de voz encerrada.');});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});window.addEventListener('pagehide',stop);
 new MutationObserver(()=>{if(section.hidden)stop();}).observe(section,{attributes:true,attributeFilter:['hidden']});
 return {onReply(text){if(suppressReply){suppressReply=false;return;}if(visible()&&$('voice-auto-reply').checked)speak(text,!!session);else if(session)endSession();},beforeSend(){const keep=voiceSubmitting&&!!session;if(keep)cancelMedia();else endSession('Processando mensagem. Microfone desligado.');suppressReply=false;controls();},stop,refresh:controls,mute(){ $('voice-auto-reply').checked=false;stop();},repeat(text){if(!supported)return false;if(!mode){setMode(true);$('voice-auto-reply').checked=false;}if(!visible())return false;endSession();speak(text);return true;}};
}
