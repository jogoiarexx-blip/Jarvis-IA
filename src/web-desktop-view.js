export function mountWebDesktop(){
 const host=document.getElementById('local-generation'),p=document.createElement('details');p.id='web-desktop-panel';p.className='chat-library';
 const add=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;p.append(n);return n;};
 add('summary','Build Engine — jogos web para Windows');
 add('p','Piloto Carga Pesada. Empacota a versão web compilada com Electron x64, preservando os arquivos originais. F11 tela cheia; armazenamento local separado do navegador. Rede externa bloqueada.');
 const a=add('a','Abrir builds do Carga Pesada');a.href='https://github.com/jogoiarexx-blip/Jarvis-IA/actions/workflows/web-desktop.yml';a.target='_blank';a.rel='noopener noreferrer';
 add('p','Para outro jogo: obtenha o repositório Jarvis, use a pasta dist já compilada com index.html e assets locais e execute no Windows com Node 22+. Revise antes de rodar.');
 const cmd=add('pre','./scripts/build-web-desktop.ps1 -Source C:/jogo/dist -Id meu-jogo');cmd.id='web-desktop-command';
 const copy=add('button','Copiar comando');copy.type='button';copy.onclick=async()=>{try{await navigator.clipboard.writeText(cmd.textContent);copy.textContent='Comando copiado';}catch{copy.textContent='Selecione o comando acima';}};
 const d=add('a','Documentação do empacotamento');d.href='https://github.com/jogoiarexx-blip/Jarvis-IA/blob/main/desktop/web/README.md';d.target='_blank';d.rel='noopener noreferrer';
 add('p','Não compila no navegador. O pacote portátil precisa ser extraído inteiro; não é um instalador nem um EXE único. FPS, instalação e gameplay precisam de teste no PC.');
 host.after(p);return {prepare(){p.open=true;p.scrollIntoView({block:'nearest'});}};
}
