import {WINDOWS_BUILD_SCRIPT} from './java-game-windows-script.js';
import {JAVA_GAME_SOURCES} from './java-game-sources.js';
const modes={exploracao:'EXPLORACAO',sobrevivencia:'SOBREVIVENCIA',corrida:'CORRIDA',plataforma:'PLATAFORMA'};
const caps={exploracao:[1,24],sobrevivencia:[5,120],corrida:[20,120],plataforma:[1,1]};
export function planJavaGame(input){
 if(!input||typeof input.title!=='string'||!input.title.trim()||input.title.length>64||!/^[\p{L}\p{N} _-]+$/u.test(input.title)||!Object.hasOwn(modes,input.genre))throw Error('Título ou gênero inválido.');
 const [min,max]=caps[input.genre];for(const [k,lo,hi] of [['goal',min,max],['difficulty',1,5],['seed',0,4294967295]])if(!Number.isSafeInteger(input[k])||input[k]<lo||input[k]>hi)throw Error('Parâmetro inválido: '+k+' ('+lo+' a '+hi+')');
 const spec={title:input.title.trim(),genre:input.genre,goal:input.goal,difficulty:input.difficulty,seed:input.seed};
 return {version:1,engine:'Java2D / Swing',jdk:21,spec,features:['Movimentação e HUD','Pausa e reinício','Objetivo e estados de conclusão','Recorde local','Testes de lógica e save'],limits:'Protótipo 2D por template, sem arte externa, áudio, multiplayer ou 3D. Dificuldade afeta corrida e sobrevivência; plataforma tem mapa fixo. Não compila no navegador.'};
}
const javaString=s=>'"'+s.replace(/\\/g,'\\\\').replace(/"/g,'\\"')+'"';
export function generateJavaGame(input,expected,approved){
 if(approved!==true)throw Error('Aprovação explícita necessária.');
 const plan=planJavaGame(input);if(JSON.stringify(plan)!==JSON.stringify(expected))throw Error('Plano mudou; revise novamente.');
 const s=plan.spec,id=s.title.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,48)||'game';
 const config='package game;\nfinal class Config {\n static final String TITLE='+javaString(s.title)+';\n static final String ID='+javaString(id+'-'+s.genre+'-'+s.seed)+';\n static final GameState.Mode MODE=GameState.Mode.'+modes[s.genre]+';\n static final int GOAL='+s.goal+', DIFFICULTY='+s.difficulty+';\n static final long SEED='+s.seed+'L;\n}\n';
 const readme='# '+s.title+'\n\nProtótipo Java2D / Swing, JDK 21. Sem dependências externas.\\n\nWindows PowerShell ou terminal com JDK:\n\njavac --release 21 -encoding UTF-8 -d out src/game/*.java test/game/*.java\njava -cp out game.GameTest\njava -cp out game.Main --smoke\njava -cp out game.Main\n\nPara empacotar (JAR, ainda requer Java):\njar --create --file game.jar --main-class game.Main -C out game\njava -jar game.jar\n\nWASD/setas, espaço para pular, P pausa, R reinicia. Recorde salvo em .jarvis-games na pasta de usuário. Para criar EXE no Windows x64, com JDK 21 e WiX 3.x, execute ./build-windows.ps1 no PowerShell após revisar o script (ou use -PortableOnly). A pasta build-windows/delivery contém os artefatos se a compilação passar. O navegador não executa esse script. Teste instalação e gameplay antes de distribuir.\n';
 return {plan,files:{...JAVA_GAME_SOURCES,'src/game/Config.java':config,'build-windows.ps1':WINDOWS_BUILD_SCRIPT,'README.md':readme.replace(/\\n/g,'\n'),'jarvis-java-game.json':JSON.stringify({format:'jarvis-java-game',version:1,plan,entry:'game.Main',validation:'Fonte gerada; compilação do projeto exportado deve ser executada com JDK.'},null,2)}};
}
// Store-only ZIP: fixed generated UTF-8 filenames; no dependencies or execution.
const enc=new TextEncoder();
export function crc32(bytes){let c=0xffffffff;for(const b of bytes){c^=b;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;}
export function zipJavaGame(result){
 const expected=generateJavaGame(result.plan.spec,result.plan,true);if(JSON.stringify(expected.files)!==JSON.stringify(result.files))throw Error('Arquivos divergentes do plano.');
 return zipGeneratedFiles(expected.files);
}
export function zipGeneratedFiles(files){
 const locals=[],central=[];let offset=0,size=0;const u16=(d,i,v)=>d.setUint16(i,v,true),u32=(d,i,v)=>d.setUint32(i,v,true);
 for(const [path,text] of Object.entries(files)){
  const name=enc.encode(path),bytes=text instanceof Uint8Array?text:enc.encode(text),crc=crc32(bytes),local=new Uint8Array(30+name.length),l=new DataView(local.buffer);
  u32(l,0,0x04034b50);u16(l,4,20);u16(l,6,0x800);u16(l,12,33);u32(l,14,crc);u32(l,18,bytes.length);u32(l,22,bytes.length);u16(l,26,name.length);local.set(name,30);
  const c=new Uint8Array(46+name.length),d=new DataView(c.buffer);u32(d,0,0x02014b50);u16(d,4,20);u16(d,6,20);u16(d,8,0x800);u16(d,14,33);u32(d,16,crc);u32(d,20,bytes.length);u32(d,24,bytes.length);u16(d,28,name.length);u32(d,42,offset);c.set(name,46);
  locals.push(local,bytes);central.push(c);offset+=local.length+bytes.length;size+=c.length;
 }
 const end=new Uint8Array(22),d=new DataView(end.buffer);u32(d,0,0x06054b50);u16(d,8,central.length);u16(d,10,central.length);u32(d,12,size);u32(d,16,offset);
 return new Blob([...locals,...central,end],{type:'application/zip'});
}
