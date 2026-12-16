import {cityDesign} from './urban.js';
import {validate,isGame,kinds,palettes} from './model.js';
import {esc,compile} from './build.js';
import {design,stagePlan,targetLabel} from './documents.js';
import {story} from './narrative.js';
import {zipGeneratedFiles} from '../java-game-generator.js';

const style=`
*{box-sizing:border-box}
body{margin:0;color:var(--white);background:var(--bg);font:16px/1.6 system-ui,sans-serif;overflow-wrap:anywhere}
main,header,footer{width:min(91%,1240px);margin:auto}
header,footer,.buttons,.grid,.row{display:flex;justify-content:space-between;align-items:center;gap:18px}
header,footer{padding:22px 0}
header span{font-weight:900;letter-spacing:-.03em}
b{color:var(--accent)}
section{margin-bottom:3rem}
a{color:inherit;font-weight:700;text-decoration:none}
a:hover{text-decoration:underline}
.splash{background:var(--base);border-radius:24px;position:relative;isolation:isolate;min-height:540px;overflow:hidden;padding:6%;display:flex;align-items:center}
.splash:before,.splash img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-2}
.splash:before{content:"";background:linear-gradient(90deg,#060b19f5,#090d1da6 47%,#09102222);z-index:-1}
small{display:block;text-transform:uppercase;letter-spacing:.14em;font-size:.75rem;font-weight:800;color:var(--accent)}
h1,h2,p{margin:0}
h1{font-size:clamp(38px,6vw,96px);line-height:.94;font-weight:950;font-style:italic;letter-spacing:-.056em;max-width:14ch;text-transform:uppercase;margin:.32em 0}
h2{font-size:clamp(24px,3vw,43px);line-height:1.1;letter-spacing:-.02em;margin:.3em 0 .55em}
p{max-width:51ch;color:#e0e6f2}
.buttons{flex-wrap:wrap;justify-content:start;gap:18px;margin-top:1.8rem;font-size:15px}
.play{background:var(--accent);color:#0c1830;padding:13px 24px;border-radius:32px;display:inline-block}
.grid{align-items:start;gap:6%;padding:1rem 3%}
article{flex:1;min-width:0}
.row{flex-wrap:wrap;border-bottom:1px solid #fff2;padding:14px 0;gap:6px}
.row strong{flex:1;margin:0 .75em}
ol{list-style:none;padding:0}
footer{border-top:1px solid #fff3;font-size:.86rem;color:#e0e6f2}
@media(max-width:680px){.grid{display:grid;grid-template-columns:1fr;gap:30px}.splash{padding:32px 7%;min-height:520px;align-items:end}.splash:before{background:linear-gradient(0deg,#080e20 2%,#080e20c4 58%,#08101f00)}.splash img{object-position:58% 38%;height:68%}.splash p{font-size:.95rem}header{font-size:14px}section{margin-bottom:24px}}
`;
export function publicPage(project,photo,preview=false){
 const s=validate(project);
 if(!isGame(s)||!/^data:image\/(?:webp|png);base64,[a-zA-Z0-9+/]+=*$/.test(photo)||photo.length>4000000)throw Error('Capa inválida.');
 const [,bg,base,,,accent,white]=palettes[s.theme],d=s.kind==='cidade'?{...design.cidade,...cityDesign(s)}:design[s.kind],stages=stagePlan(s),narrative=story(s);
 const play=preview?'<span class="play">▶ Jogar agora</span>':'<a class="play" href="jogar.html">▶ Jogar agora</a>';
 const link=preview?'<span>Baixar jogo ↓</span>':'<a href="jogar.html" download>Baixar jogo ↓</a>';
 return [
  '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">',
  '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; base-uri \'none\'">',
  '<title>'+esc(s.title)+'</title><meta name="description" content="'+esc(s.summary)+'">',
  '<style>:root{--bg:'+bg+';--base:'+base+';--accent:'+accent+';--white:'+white+'}'+style+'</style></head><body>',
  '<header><span><b>✦</b> '+esc(s.title)+'</span>'+(preview?'Como jogar':'<a href="#guia">Como jogar ↓</a>')+'</header>',
  '<main><section class="splash"><img alt="" src="'+photo+'"><div><small>'+kinds[s.kind]+' · '+stages.length+(stages.length===1?' fase':' fases')+'</small>',
  '<h1>'+esc(s.title)+'</h1><p>'+esc(s.summary)+'</p><div class="buttons">'+play+link+'</div></div></section>',
  '<section class="grid" id="guia"><article><small>A história</small><h2>'+esc(narrative.hero)+'</h2><p>'+esc(narrative.premise)+'</p></article>',
  '<article><small>Como jogar</small><h2>'+esc(d.objective)+'</h2><p>'+esc(d.controls)+'</p></article></section>',
  '<section class="grid"><article><small>Campanha</small><h2>Conheça as fases</h2><ol>',
  ...stages.map(row=>'<li class="row"><b>'+String(row.level).padStart(2,'0')+'</b><strong>'+esc(row.name)+'</strong><span>'+targetLabel(s.kind,row.target)+'</span></li>'),
  '</ol></article></section></main><footer><span>Para computador e celular · '+(['cidade','labirinto'].includes(s.kind)?'Requer WebGL':'Disponível offline')+'</span>'+play+'</footer></body></html>'
 ].join('\n');
}
export function publicPackage(project,photo){
 return zipGeneratedFiles({'index.html':publicPage(project,photo),'jogar.html':compile(project).standalone});
}
