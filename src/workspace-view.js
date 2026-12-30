// Interface CP54-UI. Navigation and visual shortcuts only; no execution privileges.
export function mountWorkspace({dashboard,isBusy=()=>false}){
 const $=id=>document.getElementById(id),sidebar=$('jarvis-sidebar'),toggle=$('sidebar-toggle'),media=matchMedia('(max-width: 760px)');
 function drawer(open,restore=false){const shown=media.matches&&open;document.body.classList.toggle('drawer-open',shown);toggle.setAttribute('aria-expanded',String(shown));toggle.setAttribute('aria-label',shown?'Fechar menu':'Abrir menu');sidebar.inert=media.matches&&!shown;if(restore&&media.matches)toggle.focus();}
 drawer(false);media.addEventListener('change',()=>drawer(false));
 toggle.onclick=()=>drawer(toggle.getAttribute('aria-expanded')!=='true');
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true')drawer(false,true);});
 async function open(id){drawer(false);await dashboard.open(id);}
 $('manage-notes').onclick=()=>{if(!isBusy())return open('long-save');};
 $('sidebar-projects').onclick=()=>open('project-select');
 $('sidebar-files').onclick=()=>open('files-input');
 $('home-chat').addEventListener('click',()=>drawer(false));
 $('chat-clear').addEventListener('click',()=>{if(!isBusy())open('message').then(()=>$('message').focus());});
 $('chat-sessions').addEventListener('click',e=>{if(!isBusy()&&e.target.closest('.chat-session'))drawer(false);});
 $('module-nav').addEventListener('click',e=>{if(e.target.closest('button'))drawer(false);});
 $('routine-today').onclick=async()=>{if(isBusy())return;await open('message');$('message').value='O que temos que fazer hoje?';$('message').focus();};
 $('chat-attach').onclick=()=>{if(!isBusy()&&!$('chat-file').disabled)$('chat-file').click();};
 function syncFile(){const visible=$('chat-file-label').textContent!=='Nenhum anexo';$('chat-file-info').hidden=!visible;$('chat-attach').disabled=$('chat-file').disabled;}
 new MutationObserver(syncFile).observe($('chat-file-label'),{childList:true,characterData:true,subtree:true});new MutationObserver(syncFile).observe($('chat-file'),{attributes:true,attributeFilter:['disabled']});syncFile();
 function scrollVoice(){if(!$('voice-panel').hidden)$('voice-panel').scrollIntoView({block:'nearest'});}
 $('chat-voice-mode').addEventListener('click',async()=>{if($('message').closest('section').hidden)await open('message');scrollVoice();});
 $('chat-voice-shortcut').onclick=()=>$('chat-voice-mode').click();
 $('chat-mic').onclick=()=>{if(isBusy())return;if($('voice-panel').hidden)$('chat-voice-mode').click();scrollVoice();if(!$('voice-listen').disabled)$('voice-listen').click();};
 function syncVoice(){$('chat-voice-shortcut').setAttribute('aria-pressed',$('chat-voice-mode').getAttribute('aria-pressed'));$('chat-mic').disabled=$('chat-send').disabled;}
 new MutationObserver(syncVoice).observe($('chat-voice-mode'),{attributes:true,attributeFilter:['aria-pressed']});new MutationObserver(syncVoice).observe($('chat-send'),{attributes:true,attributeFilter:['disabled']});syncVoice();
}
