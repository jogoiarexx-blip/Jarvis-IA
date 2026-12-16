import {missionConfig} from './mission.js';
import {story} from './narrative.js';
import {sourceKit} from './source-kit.js';
import {isGame,isCanvas,kinds,palettes,validate,compileRules,serialize,siteItems} from './model.js';
import {makeDocument,design,stagePlan} from './documents.js';
import {runLogic,parseLogic} from './logic.js';
import {populateField} from './layout.js';
import {createSimulation} from './simulation.js';
import {illustrator} from './art.js';
import {playCSS,playBody,bootGame} from './player.js';
import {siteBody,webCSS,bootSite} from './web.js';
import {citySaves,cityStorage,mountCitySave} from './city-save.js';
import {bootCity} from './city.js';
import {createDistrict} from './district.js';
import {createWorld3d,bootWorld3d} from '../world3d-engine.js';
import {inspectSyntax} from '../ast-analysis.js';
import {zipGeneratedFiles} from '../java-game-generator.js';

export const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const embed=x=>JSON.stringify(x,null,2).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
const worldStyle=`
*{box-sizing:border-box}body{background:#0c1120;color:#edfaff;margin:0;font:500 15px system-ui;text-align:center}main{max-width:940px;margin:auto;padding:10px}
header{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 0}strong{overflow-wrap:anywhere;text-align:left}
#hud{white-space:nowrap;color:#75f5d8}#status{margin:4px auto 8px;font-weight:800}
.scene{position:relative;width:min(100%,115vh);margin:auto}#radar{position:absolute;width:19%;right:2%;top:3%;border:1px solid #89fbff70;border-radius:7px}#screen{width:100%;aspect-ratio:16/9;display:block;margin:auto;border-radius:12px;background:#060d17}
button{background:#1a2b46;border:1px solid #425175;color:#fff;padding:10px;margin:2px;min-width:44px;min-height:44px;font:inherit;border-radius:9px;touch-action:none;cursor:pointer}
button:active{background:#236659}#pause,#restart{background:#29394e}p{font-size:.85rem;color:#c2cfdd;margin:6px}
@media(max-height:440px){header,p{display:none}canvas{width:min(100%,115vh)}button{font-size:12px;padding:5px}main{padding:0}}
`;
const landscapeStyle=`
@media (orientation:landscape) and (max-height:480px) and (min-width:560px){
 main{display:grid;grid-template-columns:minmax(0,1fr) clamp(210px,34vw,300px);gap:4px 9px;padding:5px;align-content:start}
 header{grid-column:1;grid-row:1;display:flex;font-size:12px;padding:0}
 header strong{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 .scene{grid-column:1;grid-row:2;width:min(100%,125dvh)}
 .controls{grid-column:2;grid-row:1/4;align-self:center;display:grid;grid-template-columns:repeat(3,1fr)}
 .controls button{padding:3px;min-width:0;min-height:42px;font-size:12px}
 .controls #use{grid-column:span 2}
 #questName,#task,#status{grid-column:1;margin:0;line-height:1.25}
 .cidade #task{min-height:0;font-size:13px;margin:0}
 .cidade #questName{margin:0}
 #status{font-size:12px}
 .cidade #citySlots{grid-column:1/-1;margin:0;padding:3px 0}
 .cidade #citySlots button{min-height:35px;font-size:12px}
 .cidade #saveInfo{margin:0;font-size:11px}
 main>p{display:none}
}
`;
function worldBody(s){
 const width=s.quality==='low'?480:s.quality==='high'?960:640;
 return '<main><header><strong>'+esc(s.title)+'</strong><span id="hud"></span></header><div class="scene"><canvas id="screen" width="'+width+'" height="'+width*9/16+'"></canvas><canvas id="radar" width="180" height="180" aria-label="Mapa do labirinto"></canvas></div>'+
  '<div role="status" id="status"></div><div class="controls">'+['turnLeft','left','forward','back','right','turnRight'].map((key,i)=>'<button data-key="'+key+'">'+['Girar ↶','←','↑','↓','→','Girar ↷'][i]+'</button>').join('')+
  '<button id="pause">Pausar</button><button id="restart">Reiniciar</button></div><p>WASD para andar · Q/E para girar · Shift para correr</p></main>';
}
export function runtimeConfig(s){
 const {kind,title,seed,speed,lives,quality,theme}=s;
 if(isCanvas(s))return {kind,title,skin:s.skin,weather:s.weather,rewards:s.rewards,story:story(s),seed,speed,lives,quality,theme,colors:palettes[theme].slice(1),rules:compileRules(s.rules),logic:parseLogic(s.logic),levels:stagePlan(s).map(stage=>({...stage,colors:palettes[stage.theme].slice(1)})),label:kinds[kind],objective:design[kind].objective};
 if(isGame(s))return {...(kind==='cidade'?{...missionConfig(s),cityMap:s.cityMap,paint:s.paint,skin:s.skin,mission:s.mission,flow:s.flow,buildings:s.buildings,mechanic:s.mechanic,tech:s.tech}:{}),title,seed,kind,theme,ending:story(s).ending,accent:palettes[theme][5].slice(1).match(/../g).map(h=>parseInt(h,16)/255),quality:quality==='low'?'low':'medium',size:s.size,crystals:s.goal};
 return {title,kind,contact:s.contact,rows:siteItems(s)};
}
function baseSources(s,config){
 if(isCanvas(s))return {body:playBody,css:playCSS,
  parts:{'logic.js':runLogic.toString(),'simulation.js':populateField.toString()+'\n'+createSimulation.toString(),'art.js':illustrator.toString(),'main.js':bootGame.toString()+'\nbootGame(config,createSimulation,illustrator);'}};
 if(s.kind==='cidade')return {body:worldBody(s).replace('Mapa do labirinto','Mapa da cidade').replace('<button id="pause">','<button id="ride">Dirigir</button><button id="use">Interagir</button><button id="camera">Câmera</button><button id="pause">').replace('<div role="status"','<div id="questName"></div><div id="task"></div><div role="status"').replace('</main>','<section id="citySlots" aria-label="Partidas locais"><button id="saveCity">Salvar partida</button><button id="loadCity" hidden>Retomar</button><button id="loadAuto" hidden>Auto</button><p role="status" id="saveInfo"></p></section></main>').replace('Shift para correr','Shift para correr · F carro · G interagir · C câmera'),css:worldStyle+landscapeStyle+'#citySlots{margin:9px auto 0;padding:6px 0;border-top:1px solid #304964}#citySlots button{font-size:13px;padding:7px;color:#aaf4dc}#citySlots p{display:block}#questName{font-size:13px;color:#82e8de;margin-top:6px}#questName,#task{overflow-wrap:anywhere}#task{color:#ffe09c;margin-top:7px;min-height:2.6em}#use,#ride{background:#145455}#status{font-size:13px;color:#89ebde}@media(max-width:520px){button{padding:5px;font-size:13px}#task{font-size:14px}#hud{font-size:12px}}',
  parts:{'simulation.js':createWorld3d.toString(),'district.js':createDistrict.toString(),'save.js':[citySaves,cityStorage,mountCitySave].map(fn=>fn.toString()).join('\n'),'main.js':bootCity.toString()+'\nbootCity(config,createWorld3d);'}};
 if(isGame(s))return {body:worldBody(s),css:worldStyle+landscapeStyle,parts:{'simulation.js':createWorld3d.toString(),'main.js':bootWorld3d.toString()+'\nbootWorld3d(config,createWorld3d);'}};
 const [ink,shade,hot,sun,mint]=palettes[s.theme].slice(1);
 return {body:siteBody({...s,rows:config.rows},esc),
  css:':root{--ink:'+ink+';--shade:'+shade+';--a:'+mint+';--b:'+sun+';--c:'+hot+'}\n'+webCSS,
  parts:{'main.js':bootSite.toString()+'\nbootSite(config);'}};
}

export function compile(project,{start=1}={}){
 const s=validate(project),doc=makeDocument(s),config=runtimeConfig(s);
 if(start!==1){
  if(!isCanvas(s)||!Number.isSafeInteger(start)||!config.levels[start-1])throw Error('Fase inicial inválida.');
  config.start=start;
 }
 const {css,body,parts}=baseSources(s,config);
 const scripts={'config.js':'const config = '+embed(config)+';',...parts};
 const reports=[];
 for(const [file,code] of Object.entries(scripts)){
  if(/<\/script/i.test(code))throw Error('Script inválido: '+file);
  const result=inspectSyntax(file,code,{mode:'script'});
  if(!result.ok||result.limited)throw Error('Falha de análise em '+file+' '+(result.errors?.[0]?.message||''));
  reports.push({file,bytes:new TextEncoder().encode(code).length,lines:code.split('\n').length,functions:result.counts.functions});
 }
 const html=standalone=>{
  const src=standalone?"'unsafe-inline'":"'self'";
  const policy="default-src 'none'; script-src "+src+"; style-src "+src+"; img-src data:; object-src 'none'; connect-src 'none'; form-action 'none'; base-uri 'none'";
  const tags=Object.entries(scripts).map(([name,code])=>standalone?'<script>\n'+code+'\n</script>':'<script src="./src/'+name+'"></script>').join('\n');
  return '<!doctype html>\n<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
   '<meta http-equiv="Content-Security-Policy" content="'+policy+'"><title>'+esc(s.title)+'</title>\n'+
   (standalone?'<style>\n'+css+'\n</style>':'<link rel="stylesheet" href="./style.css">')+
   '</head>\n<body class="'+s.kind+'">\n'+body+'\n'+tags+'\n</body></html>';
 };
 const standalone=html(true);
 const files={'index.html':html(false),'style.css':css};
 for(const [name,code] of Object.entries(scripts))files['src/'+name]=code;
 Object.assign(files,sourceKit(Object.keys(scripts),s.kind));
 files['projeto.json']=serialize(s);
 if(isCanvas(s)&&s.logic)files['eventos.txt']=s.logic;
 files[isGame(s)?'GDD.md':'BRIEFING.md']=doc;
 files['LEIA-ME.md']=['# '+s.title,'','Abra offline.html diretamente no navegador. Para editar os arquivos separados, sirva esta pasta por HTTP local e abra index.html. O site também funciona no GitHub Pages.',
 '','Para editar fora do Estúdio, instale Node.js 20 ou superior. Não há dependências. Execute npm test na pasta do ZIP extraído para verificar a sintaxe e a inclusão de scripts. Depois, npm run build atualiza offline.html com o HTML, CSS e JavaScript editados. A ferramenta espera os nomes, os links e a ordem dos scripts originais.',
 '','Reabra projeto.json no Estúdio do Jarvis para continuar a edição por parâmetros. O projeto JSON guarda dados, não alterações externas em HTML, CSS ou JavaScript.',
 '','O arquivo de configuração é carregado antes dos outros scripts. Valide os arquivos de código com node --check antes de distribuir.',
 ...(s.kind==='cidade'?['Use Salvar partida e Retomar no mesmo navegador, origem e configuração. Auto recupera o último progresso automático. A retomada começa em pausa e com o carro parado. O ZIP não inclui partidas locais.']:[]),
 isGame(s)?design[s.kind].controls:'Revise o conteúdo de demonstração e confirme seus canais de contato antes de divulgar.'].join('\n');
 return {files,standalone,reports,bytes:new TextEncoder().encode(standalone).length};
}
export function downloadPackage(build){
 return zipGeneratedFiles({...build.files,'offline.html':build.standalone});
}
