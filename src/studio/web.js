// Self-contained illustrations and page sections. User copy is escaped by the builder.
function cake(n,round){
 let seed=n*41+86;
 const unit=()=>((seed=(seed*16807)%2147483647)/2147483647);
 const dots=(x,y,r,count)=>Array.from({length:count},(_,i)=>{
  const a=unit()*Math.PI*2,d=Math.sqrt(unit())*r;
  return '<ellipse cx="'+(x+Math.sin(a)*d).toFixed(1)+'" cy="'+(y+Math.cos(a)*d*.52).toFixed(1)+'" rx="'+(2+unit()*6).toFixed(1)+'" ry="3.6" fill="'+['#4a2017','#f8c68b','#713327','#201019'][i%4]+'"/>';
 }).join('');
 const brown=(x,y,rot)=>'<g transform="translate('+x+' '+y+') rotate('+rot+')">'+
 '<path d="M-88 0 6 28 94 -2 88 41 5 80 -87 43Z" fill="#48171b"/><path d="M6 28 94 -2 88 41 5 80Z" fill="#2d141b"/>'+
 '<path d="M-88 0 0 -52 94 -2 6 45Z" fill="#9e492c"/><path d="M-87 0 0 -51 91 -2 36 -15 11 -33 -11 -39 -65 2 -7 29 27 16 6 43Z" fill="#c46a3e"/>'+
 '<path d="M-62 -3 -18 17 -12 -1 16 -16 53 -8 M-34 -30 -22 -14 4 -7 M11 31 33 5 72 -3" stroke="#622022" stroke-width="5" fill="none"/>'+
 dots(0,0,54,20)+dots(-46,32,30,9)+'</g>';
 const cookie=(x,y,r)=>'<g transform="translate('+x+' '+y+') rotate('+r+')"><ellipse cy="12" rx="99" ry="56" fill="#913a20"/><ellipse rx="100" ry="58" fill="#c47636"/><ellipse cy="-4" rx="96" ry="52" fill="#efa052"/>'+dots(0,-4,90,47)+'</g>';
 const pastry=round?cookie:brown;
 return '<ellipse cx="253" cy="267" rx="180" ry="68" fill="#361618" opacity=".18"/><ellipse cx="240" cy="248" rx="190" ry="75" fill="#e6b895"/><ellipse cx="240" cy="239" rx="190" ry="73" fill="#fff1d7"/><ellipse cx="240" cy="236" rx="157" ry="56" fill="#efd2aa"/>'+pastry(187,184,-14)+pastry(288,193,14)+pastry(237,111,-4)+dots(235,250,145,18);
}
function pizza(n){
 const pie='<ellipse cx="240" cy="208" rx="171" ry="127" fill="#9a4928" opacity=".23"/><circle cx="240" cy="177" r="153" fill="#ad542b"/><circle cx="240" cy="169" r="151" fill="#ec9c46"/><circle cx="240" cy="169" r="132" fill="#c34123"/><circle cx="240" cy="169" r="121" fill="#ffdb78"/>';
 const toppings=Array.from({length:26},(_,i)=>{
  const a=i*2.4+n,r=Math.sqrt(i)*21,x=Math.round(240+r*Math.cos(a)),y=Math.round(169+r*Math.sin(a));
  return '<g transform="translate('+x+' '+y+') rotate('+(i*36)+')">'+
   (i%3===0?'<path d="M-5 0Q-18 -16 9 -21Q20 6-5 0" fill="#407951"/>':i%3===1?'<circle r="15" fill="#fff4ca"/>':'<circle r="18" fill="#de502c"/><circle r="11" fill="none" stroke="#ff8753" stroke-width="2"/>')+'</g>';
 }).join('');
 return pie+toppings+Array.from({length:4},(_,i)=>'<path d="M85 169h310" transform="rotate('+(i*45+17)+' 240 169)" stroke="#9c4921" opacity=".34" stroke-width="3"/>').join('');
}
export function menuArt(s){
 return /pizza|margherita/i.test(s.title+' '+s.summary+' '+s.items);
}
function graphic(kind,n){
 if(kind==='cardapio')return cake(n,n%2===0);
 if(kind==='produto'){
  return '<g transform="translate(32 34) rotate(-4 210 136)"><rect x="2" y="14" width="416" height="272" rx="20" fill="#091122" opacity=".22"/><rect width="416" height="272" rx="18" fill="#fff"/><rect x="12" y="12" height="248" width="89" rx="12" fill="var(--ink)"/><circle cx="35" cy="37" r="9" fill="var(--a)"/>'+
  Array.from({length:6},(_,i)=>'<rect x="26" y="'+(76+i*23)+'" width="'+(48+(i%2)*12)+'" height="6" rx="3" fill="#ffffff" opacity=".6"/>').join('')+
  '<rect x="120" y="30" width="150" height="13" rx="5" fill="var(--ink)"/><rect x="120" y="57" width="88" height="6" rx="3" fill="#a5afbf"/>'+
  Array.from({length:3},(_,i)=>'<rect x="'+(120+95*i)+'" y="82" rx="10" width="87" height="68" fill="'+['var(--a)','var(--b)','var(--c)'][(n+i)%3]+'"/><path d="M'+(133+95*i)+' 103h49m-49 25h25" stroke="var(--ink)" stroke-width="7" opacity=".66"/>').join('')+
  Array.from({length:13},(_,i)=>{const h=18+((i*37+n*15)%69);return '<rect x="'+(121+21*i)+'" y="'+(242-h)+'" width="14" rx="4" height="'+h+'" fill="var(--shade)"/>';}).join('')+'</g>'+
  '<g transform="translate(355 203)"><circle cx="33" cy="37" r="46" fill="var(--a)"/><path d="M8 38l15 15 32 -34" stroke="var(--ink)" stroke-width="10" stroke-linecap="round" fill="none"/></g>';
 }
 const motif=n%3;
 if(motif===0)return '<circle cx="238" cy="173" r="148" fill="var(--a)"/>'+Array.from({length:12},(_,i)=>'<ellipse cx="232" cy="174" rx="'+(47+i*8)+'" ry="146" transform="rotate('+i*12+' 232 174)" fill="none" stroke="var(--ink)" stroke-width="3.5"/>').join('')+'<circle cx="239" cy="174" r="47" fill="var(--b)"/>';
 if(motif===1)return '<g transform="translate(240 175)">'+Array.from({length:14},(_,i)=>'<rect x="-44" y="-152" width="88" height="160" rx="40" fill="'+(i%2?'var(--b)':'var(--a)')+'" transform="rotate('+i*360/14+')" />').join('')+'<circle r="53" fill="var(--ink)"/></g>';
 return Array.from({length:10},(_,i)=>'<rect x="'+(50+i*29)+'" y="'+(60+Math.sin(i*.65)*35)+'" rx="42" width="126" height="204" transform="rotate(-15 240 170)" fill="'+['var(--shade)','var(--a)','var(--b)'][i%3]+'" stroke="var(--ink)" stroke-width="3"/>').join('');
}
export function illustration(kind,n=0,pizzeria=false){
 return '<svg viewBox="0 0 480 350" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'+(pizzeria?pizza(n):graphic(kind,n))+'</svg>';
}
export function siteBody(s,esc){
 const menu=s.kind==='cardapio',studio=s.kind==='portfolio';
 const section=menu?'Cardápio':studio?'Projetos':'Recursos';
 const groups=[...new Set(s.rows.map(x=>x.category))];
 const filters=s.rows.length>1?'<div class="filters">'+['Tudo',...groups].map((name,i)=>'<button data-filter="'+(i-1)+'" aria-pressed="'+(i===0)+'">'+esc(name)+'</button>').join('')+'</div>':'';
 const photo=(key,alt,fallback)=>s.photos[key]?'<img loading="'+(key==='hero'?'eager':'lazy')+'" src="'+s.photos[key]+'" alt="'+esc(alt)+'">':fallback;
 const cards=s.rows.map((item,i)=>{
  const img=menu?(menuArt(s)?pizza(i):cake(i+1,/cookie|biscoito/i.test(item.title))):graphic(s.kind,i+1);
  const price=menu?'<strong>'+new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(item.cents/100)+'</strong><button class="pill" data-add="'+i+'" aria-label="Adicionar '+esc(item.title)+'">+ Adicionar</button>':'';
  return '<article data-group="'+groups.indexOf(item.category)+'"><div class="thumb tone'+(i%3)+'">'+photo(i,item.title,'<svg viewBox="0 0 480 350" aria-hidden="true">'+img+'</svg>')+'</div>'+
   '<div class="copy"><small>'+esc(item.category)+'</small><h3>'+esc(item.title)+'</h3><p>'+esc(item.description)+'</p>'+
   (menu?'<div class="buy">'+price+'</div>':'<a href="#contato">Falar sobre '+esc(item.title)+' ↗</a>')+'</div></article>';
 }).join('');
 const action=menu?'<button class="pill" id="bag">Sacola · 0</button>':'<a class="pill" href="#contato">Contato ↗</a>';
 const contact=s.contact?'<a id="contactLink" class="pill" href="#contato">'+esc(s.contact)+' ↗</a>':'<a href="#inicio">Voltar ao início ↑</a>';
 const faq=(!menu&&!studio)?'<section id="faq"><h2>Perguntas frequentes</h2><details><summary>O que está incluído?</summary><p>'+s.rows.map(x=>esc(x.title)).join(' · ')+'</p></details><details><summary>Como saber mais?</summary><p>'+(s.contact?'Entre em contato pelo canal abaixo.':'Explore a lista de recursos acima.')+'</p></details></section>':'';
 const bag=menu?'<dialog><header><h2>Sacola</h2><button id="close" aria-label="Fechar sacola">×</button></header><div id="lines"></div><p id="total" aria-live="polite"></p><textarea readonly id="order" aria-label="Resumo para copiar"></textarea><button class="pill" id="copy">Copiar pedido</button><p id="feedback" role="status"></p></dialog>':'';
 return '<header id="inicio"><a class="brand" href="#inicio"><i>✳</i> '+esc(s.title)+'</a><nav><a href="#lista">'+section+'</a><a href="#contato">Contato</a></nav>'+action+'</header>'+
  '<main><section class="hero"><div><small>'+[menu?'Sabores da casa':studio?'Portfólio selecionado':'Conheça o produto'][0]+'</small><h1>'+esc(s.summary)+'</h1><a class="pill" href="#lista">'+esc(s.cta)+' ↓</a></div>'+
  '<div class="heroArt">'+photo('hero',s.title,illustration(s.kind,menu?1:0,menu&&menuArt(s)))+'</div></section><section id="lista"><h2>'+section+'</h2>'+filters+'<div class="grid">'+cards+'</div></section>'+faq+'</main>'+
  '<footer id="contato"><div><small>'+esc(s.title)+'</small><h2>'+(s.contact?'Vamos conversar?':'Até a próxima!')+'</h2></div>'+contact+'</footer>'+bag;
}

export const webCSS=`
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:#fcfaf4;color:var(--ink);font:16px/1.5 system-ui,sans-serif;overflow-wrap:anywhere}
button,a{font:inherit;color:inherit;cursor:pointer}a{text-decoration:none}a:hover{text-decoration:underline}button{background:none;border:none}
header,nav,.buy,.filters,footer,.row{display:flex;align-items:center;justify-content:space-between;gap:20px}
header,main,footer{margin:auto;width:min(90%,1220px)}
header{padding:24px 0}nav{gap:28px;font-size:.95em}
.brand{font-weight:900;font-size:clamp(1rem,2.5vw,1.5rem);letter-spacing:-.045em;line-height:1.1;max-width:50%}
i{font-size:1.4em;vertical-align:middle;font-style:normal}
.pill,.filters button,.row button{display:inline-flex;align-items:center;justify-content:center;padding:.78em 1.34em;font-weight:700;border-radius:32px;background:var(--ink);color:white;font-size:.9rem;border:1px solid transparent;min-height:42px}
.pill:hover,.row button:hover{background:var(--shade);text-decoration:none}
small{font-weight:800;letter-spacing:.125em;text-transform:uppercase;font-size:.72rem}
.hero{display:grid;grid-template-columns:1.1fr 1fr;align-items:center;padding:6%;border-radius:30px;background:var(--b);position:relative;gap:2%}
h1,h2,h3{line-height:1.03;letter-spacing:-.055em;margin:0;text-wrap:balance}
h1{font-size:clamp(1.95rem,4.6vw,4.55rem);margin:.35em 0 .7em;max-width:22ch}
h2{font-size:clamp(1.8rem,4vw,3rem);margin-bottom:.6em}
h3{font-size:1.5rem;margin-top:.35em}
svg{width:100%;height:auto;display:block}
.heroArt img,.thumb img{width:100%;display:block;object-fit:cover;border-radius:20px}
.heroArt img{aspect-ratio:1.28}
.thumb img{height:100%;min-height:0;border-radius:0}
#lista,#faq{padding:4.5rem 0 1.5rem}
.filters{justify-content:flex-start;flex-wrap:wrap;margin-bottom:1.6rem;gap:8px}
.filters button[aria-pressed=false]{background:transparent;color:var(--ink);border-color:#0003}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:22px}
article{border:1px solid #28222122;border-radius:22px;overflow:hidden;background:white;display:flex;flex-direction:column}
article[hidden]{display:none}
.thumb{height:clamp(170px,20vw,265px);display:grid;place-items:center;overflow:hidden;background:var(--c)}
.tone1{background:var(--b)}.tone2{background:var(--a)}
.thumb svg{height:100%;min-height:0;transition:transform .3s}
article:hover svg{transform:scale(1.055)}
.copy{padding:24px;display:flex;flex-direction:column;align-items:flex-start;flex:1}
.copy p{color:#444753;margin:.8em 0 1.7em}
.copy a,.buy{margin-top:auto;font-weight:700}
.buy{width:100%;gap:8px;flex-wrap:wrap}
details{border-top:1px solid #0003;padding:1.25em 0}
summary{cursor:pointer;font-weight:bold}
footer{border-top:1px solid #0003;padding:3rem 0;margin-top:3rem;flex-wrap:wrap}
footer h2{margin:.3em 0}
body.cardapio{background:#fff6e8;color:#361d1b}
.cardapio .hero{background:#ffdbac}
.cardapio h1,.cardapio h2,.cardapio h3{font-family:Georgia,serif;font-weight:500;letter-spacing:-.045em}
.cardapio .pill{background:#642c24}
.cardapio .heroArt{background:radial-gradient(ellipse,#fff7cf99 50%,transparent 51%)}
.portfolio{background:var(--ink);color:white}
.portfolio .hero{background:transparent;padding:5% 0;border-bottom:1px solid #fff4;border-radius:0}
.portfolio h1{font-weight:600}
.portfolio .pill,.portfolio .filters button{background:var(--a);color:var(--ink)}
.portfolio .filters button[aria-pressed=false]{background:none;color:white;border-color:#fff4}
.portfolio .grid{grid-template-columns:repeat(2,minmax(0,1fr))}
.portfolio article{background:var(--shade)}
.portfolio .copy p{color:white}
.portfolio footer{border-color:#fff3}
.produto .hero{background:linear-gradient(120deg,var(--b),var(--a))}
dialog{width:min(94%,480px);border:none;background:white;border-radius:22px;color:var(--ink);padding:22px;max-height:90dvh}
dialog::backdrop{background:#090919aa}
dialog header{width:100%;padding-top:0}
dialog h2{margin:0;font-size:1.7rem}
#close{font-size:30px}
.row{gap:5px;margin:12px 0}
.row span{flex:1}
.row button{padding:0;width:42px}
#total{font-size:1.3rem;font-weight:800}
textarea{width:100%;min-height:100px;padding:12px;margin-bottom:16px;border-radius:10px;resize:vertical}
@media(max-width:680px){
 nav{display:none}header{gap:8px;padding:16px 0}.brand{max-width:55%}
 .hero,.portfolio .grid{grid-template-columns:1fr}
 .hero{padding:8%;border-radius:22px;gap:14px}
 .heroArt svg{max-height:240px}#lista,#faq{padding-top:2.4rem}
 .copy{padding:18px}.pill,.filters button{font-size:.84rem}
}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}*{transition:none!important}}
`;

export function bootSite(data){
 const $=id=>document.getElementById(id);
 const filters=[...document.querySelectorAll('[data-filter]')];
 for(const button of filters)button.onclick=()=>{
  for(const f of filters)f.setAttribute('aria-pressed',String(f===button));
  for(const card of document.querySelectorAll('[data-group]'))card.hidden=button.dataset.filter!=='-1'&&card.dataset.group!==button.dataset.filter;
 };
 if(data.contact&&window===parent){
  $('contactLink').href=data.contact.includes('@')?'mailto:'+data.contact:'https://wa.me/'+data.contact.replace(/\D/g,'');
 }
 // A fragment-only href inside srcdoc inherits the editor's URL.
 if(window!==parent)for(const a of document.querySelectorAll('a[href^="#"]')){
  a.onclick=e=>{
   e.preventDefault();
   const target=$(a.getAttribute('href').slice(1));
   target?.scrollIntoView({block:'start'});
  };
 }
 if(data.kind!=='cardapio')return;
 const bag=document.querySelector('dialog'),qty=data.rows.map(()=>0);
 const money=cents=>(cents/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
 function update(){
  let total=0;
  const list=[data.title];
  $('lines').replaceChildren();
  $('bag').textContent='Sacola · '+qty.reduce((a,b)=>a+b,0);
  $('feedback').textContent='';
  data.rows.forEach((row,i)=>{
   if(!qty[i])return;
   const price=qty[i]*row.cents;
   total+=price;
   const label=qty[i]+' × '+row.title+' · '+money(price);
   list.push(label);
   const el=document.createElement('div'),name=document.createElement('span');
   el.className='row';name.textContent=label;el.append(name);
   for(const d of [-1,1]){
    const b=document.createElement('button');
    b.textContent=d<0?'−':'+';
    b.setAttribute('aria-label',(d<0?'Retirar ':'Adicionar ')+row.title);
    b.onclick=()=>{qty[i]=Math.min(99,qty[i]+d);update();};
    el.append(b);
   }
   $('lines').append(el);
  });
  const empty=list.length===1;
  $('total').textContent=empty?'Sua sacola está vazia.':'Total · '+money(total);
  $('order').value=[...list,$('total').textContent].join('\n');
  $('copy').hidden=$('order').hidden=empty;
 }
 for(const b of document.querySelectorAll('[data-add]'))b.onclick=()=>{
  const i=+b.dataset.add;qty[i]=Math.min(99,qty[i]+1);update();bag.showModal();
 };
 $('bag').onclick=()=>{update();bag.showModal();};
 $('close').onclick=()=>bag.close();
 $('copy').onclick=async()=>{
  $('order').select();
  try{await navigator.clipboard.writeText($('order').value);$('feedback').textContent='Resumo copiado. Confira antes de enviar.';}
  catch{$('feedback').textContent='Copie o texto selecionado acima.';}
 };
}
