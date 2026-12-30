import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,kinds,palettes,isGame,compileRules,validate,serialize,deserialize,siteItems} from '../src/studio/model.js';
import {stagePlan,propose,makeDocument,readDesign} from '../src/studio/documents.js';
import {saveRevision,loadShelf,removeProject,stageDraft,readDraft,historyStack} from '../src/studio/store.js';
import {studioIntent,describeStudio} from '../src/studio/chat.js';
import {compile,runtimeConfig,downloadPackage} from '../src/studio/build.js';
import {createSimulation} from '../src/studio/simulation.js';

for(const kind of Object.keys(kinds))test('Estúdio gera pacote e HTML independente — '+kind,async()=>{
 const s=fresh(kind),result=compile(s);
 assert.deepEqual(deserialize(result.files['projeto.json']),s);
 assert.match(result.standalone,/default-src 'none'/);
 assert.match(result.standalone,/connect-src 'none'/);
 assert.match(result.files['index.html'],/style-src 'self';/);
 assert.doesNotMatch(result.files['index.html'],/<style\b|\sstyle\s*=/i);
 assert.ok(!result.standalone.includes('<script src='));
 assert.ok(result.reports.every(x=>x.bytes>0&&x.lines>0));
 const zip=new DataView(await downloadPackage(result).arrayBuffer());
 assert.equal(zip.getUint32(0,true),0x04034b50);
 assert.equal(zip.getUint16(zip.byteLength-12,true),Object.keys(result.files).length+1);
 if(isGame(s)){
  for(const theme in palettes){
   const sample={...s,theme,notes:'História\ncapítulo 2',title:'Projeto #7'};
   const reloaded=readDesign(makeDocument(sample),fresh(kind)).project;
   assert.deepEqual(reloaded,sample);
  }
 }
});
test('GDD de outro autor conserva notas e valida parâmetros',()=>{
 const raw='# História\n**Título**: Norte\nGênero: coleta\nFases: 5\nObjetivo: 8\n- Manter o progresso';
 const {project:s}=readDesign(raw,fresh());
 assert.equal(s.goal,8);assert.equal(s.stages,5);
 assert.match(s.notes,/Manter o progresso/);
 assert.throws(()=>readDesign(raw+'\nVidas: -1',fresh()));
 assert.throws(()=>readDesign(raw+'\nFases: 1',fresh()));
 assert.throws(()=>readDesign('Gênero: desconhecido',fresh()));
});
test('Chat prepara alterações explícitas e preserva ferramentas existentes',()=>{
 assert.equal(studioIntent('Criar jogo em Java'),null);
 assert.equal(studioIntent('não crie um site'),null);
 assert.equal(studioIntent('crie um jogo e publique'),null);
 assert.equal(studioIntent('continuar meu jogo').mode,'resume');
 const q=studioIntent('Crie um GDD de plataforma chamado Salto Astral com 6 fases e 4 vidas');
 assert.match(describeStudio(q).text,/GDD — Salto Astral/);
 const edit=propose('Adicione 2 fases, tema neon e 5 vidas',fresh());
 assert.equal(edit.stages,5);assert.equal(edit.theme,'aurora');assert.equal(edit.lives,5);
 assert.throws(()=>propose('Remova 3 fases',fresh()));
});
test('Pedido de criação leve mantém a meta visual, sem prometer desempenho',()=>{
 const prompt='Crie um jogo de coleta chamado Farol Lilás com 3 fases leve para celular sem ficar feio';
 const intent=studioIntent(prompt),description=describeStudio(intent),s=propose(prompt);
 assert.equal(intent.mode,'proposal');assert.equal(intent.idea,prompt);
 assert.equal(description.label,'Revisar projeto');
 assert.match(description.text,/Modo econômico selecionado/);
 assert.match(description.text,/precisam ser avaliados no aparelho alvo/);
 assert.equal(s.title,'Farol Lilás');assert.equal(s.kind,'coleta');
 assert.equal(s.stages,3);assert.equal(s.quality,'low');
 assert.ok(s.notes.includes(prompt));assert.match(s.notes,/não foram medidos/);
 const other=propose('Crie um jogo de corrida para aparelhos bem fracos sem que seja feio');
 assert.equal(other.quality,'low');assert.equal(other.kind,'corrida');
 const cfg=runtimeConfig(s),build=compile(s);
 assert.equal(cfg.quality,'low');assert.equal(cfg.levels.length,3);
 assert.deepEqual(deserialize(build.files['projeto.json']),s);
 assert.ok(!build.standalone.includes('Pedido original'));
 for(const q of [
  'Não crie um jogo de coleta leve para celular sem ficar feio',
  'Crie um jogo e publique leve para celular sem ficar feio',
  'Crie um jogo de coleta sem inimigos leve para celular sem ficar feio',
  'Crie um jogo de coleta leve para celular sem ficar feio; publique',
  'Crie um jogo de coleta leve para celular sem testar',
  'Edite o jogo Farol Lilás leve para celular sem ficar feio',
  'Crie um site leve para celular sem ficar feio'
 ]){assert.equal(studioIntent(q),null,q);assert.throws(()=>propose(q),q);}
 assert.throws(()=>propose(prompt,fresh()),'não relaxa a validação de edição');
});
test('Projetos mantêm 12 versões e detectam concorrência entre abas',()=>{
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 let ref=null;
 for(let i=0;i<15;i++)ref=saveRevision(storage,ref,{...fresh(),title:'V'+i});
 const list=loadShelf(storage);
 assert.equal(list[0].history.length,12);assert.equal(list[0].history[0].number,4);
 stageDraft(storage,ref,fresh('produto'));assert.deepEqual(readDraft(storage).session,ref);
 const stale=ref;ref=saveRevision(storage,ref,fresh());
 assert.throws(()=>saveRevision(storage,stale,fresh('labirinto')));
 assert.throws(()=>removeProject(storage,stale));
 removeProject(storage,ref);assert.deepEqual(loadShelf(storage),[]);
});
test('Desfaz e refaz sem aceitar estado inválido',()=>{
 const stack=historyStack(fresh());
 stack.change(fresh('produto'));stack.undo();
 assert.throws(()=>stack.change({...fresh(),seed:Infinity}));
 assert.equal(stack.redo().kind,'produto');
 stack.undo();stack.change(fresh('coleta'));assert.ok(!stack.canRedo);
});
test('Configuração não permite injetar marcação ou código',()=>{
 const title='</script><script>alert(1)</script>';
 for(const kind of Object.keys(kinds)){
  const p={...fresh(kind),title,summary:title,notes:'NOTAS_PRIVADAS'};
  const html=compile(p).standalone;
  assert.ok(!html.includes(title));assert.ok(!html.includes('NOTAS_PRIVADAS'));
  assert.deepEqual(deserialize(serialize(p)),p);
 }
 for(const kind of ['constructor','__proto__',null])assert.throws(()=>validate({...fresh(),kind}));
 assert.throws(()=>validate({...fresh(),script:'alert(1)'}));
 assert.throws(()=>validate({...fresh('produto'),contact:'javascript:alert(1)'}));
 assert.throws(()=>validate({...fresh('cardapio'),items:'A|B|C|-1'}));
 assert.equal(siteItems({...fresh('cardapio'),items:'A|B|C|0,29'})[0].cents,29);
});
test('Regras são limitadas e disparadas a cada quantidade configurada',()=>{
 for(const q of ['while(true){}','ao passar vida +9','ao coletar a cada 0 pontos +1','ao passar escudo +200'])assert.throws(()=>compileRules(q));
 const cfg=runtimeConfig({...fresh('coleta'),goal:2,rules:'ao coletar a cada 2 pontos +70\nao coletar a cada 2 escudo +3'});
 const {state:s,step}=createSimulation(cfg);
 Object.assign(s.player,s.crystals[0]);step(1/60);
 assert.equal(s.points,100);
 Object.assign(s.player,s.crystals[0]);step(1/60);
 assert.equal(s.points,270);assert.equal(s.shield,3);
 Object.assign(s.player,s.portal);step(1/60);
 assert.equal(s.phase,'next');
 const next=createSimulation(cfg,2,s.points);
 assert.equal(next.state.entry,s.points);
});
test('Corrida e sobrevivência são determinísticas e chegam a uma conclusão',()=>{
 for(const kind of ['corrida','sobrevivencia']){
  const cfg=runtimeConfig({...fresh(kind),stages:1,duration:10,lives:9});
  const a=createSimulation(cfg),b=createSimulation(cfg);
  for(let i=0;i<800;i++){
   const input={up:true,action:i<120};
   a.step(1/60,input);b.step(1/60,input);
  }
  assert.deepEqual(a.state,b.state);
  assert.equal(a.state.phase,'won');
  assert.ok(a.state.traffic.length<20);
  assert.ok(a.state.bursts.length<=16);
 }
});
test('Derrota bloqueia novos passos e vidas não caem abaixo de zero',()=>{
 const s=runtimeConfig({...fresh('sobrevivencia'),lives:1});
 const game=createSimulation(s);Object.assign(game.state.guards[0],game.state.player);
 game.step(1/60);assert.equal(game.state.phase,'lost');
 const snap=JSON.stringify(game.state);game.step(1/60,{right:true});
 assert.equal(JSON.stringify(game.state),snap);
});
test('Campanha aplica os limites das fases',()=>{
 const levels=stagePlan({...fresh('corrida'),stages:12,difficulty:5});
 assert.equal(levels.length,12);assert.equal(levels[11].pressure,10);
 assert.equal(new Set(levels.map(x=>x.seed)).size,12);
});
test('Plataformas atravessáveis em 300 cenários só com comandos de movimento',()=>{
 for(const speed of [70,100,140])for(let seed=1;seed<=100;seed++){
  const cfg=runtimeConfig({...fresh('plataforma'),speed,goal:12,stages:1,seed,lives:9});
  const game=createSimulation(cfg),s=game.state,p=s.player;
  let index=0;
  for(let i=0;i<6000&&s.phase==='play';i++){
   const b=s.blocks[index],next=s.blocks[index+1];
   const x=index===s.blocks.length-2?s.portal.x:next.x+next.w*.5;
   const action=(p.ground&&p.x>=b.x+b.w-45)||(!p.ground&&p.vy>55&&p.jumps===1&&(p.x<x-26||next.y<p.y-14));
   const d=x-p.x-p.vx*.054;
   game.step(1/60,{action,right:d>3,left:d< -3});
   if(p.ground&&p.x>=next.x-4&&s.count>index)index++;
  }
  assert.equal(s.phase,'won','Semente '+seed+' velocidade '+speed);
 }
});

import {parseLogic,runLogic,scripts} from '../src/studio/logic.js';
import {resizeChapters} from '../src/studio/campaign.js';
test('Fases personalizadas são reproduzíveis em GDD, JSON e no motor',()=>{
 const s={...fresh('corrida'),chapters:{2:{theme:'floresta',name:'Curva oeste',target:560,seed:52,pressure:8}}};
 const restored=deserialize(serialize(s));
 const plan=stagePlan(restored);
 assert.deepEqual(plan,stagePlan(readDesign(makeDocument(s),fresh()).project));
 assert.equal(plan[1].name,'Curva oeste');
 const config=runtimeConfig(restored);
 assert.equal(createSimulation(config,2).state.target,560);
 assert.deepEqual(config.levels[1].colors,palettes.floresta.slice(1));
 assert.match(compile(restored,{start:2}).files['src/config.js'],/"start": 2/);
 assert.throws(()=>compile(restored,{start:12}));
 assert.throws(()=>validate({...s,chapters:{2:{seed:'t'}}}));
 assert.throws(()=>validate({...s,chapters:{4:{name:'Extra'}}}));
 assert.deepEqual(resizeChapters(s.chapters,1),{});
});
test('Lógica de jogo sem avaliação arbitrária, com testes de limites',()=>{
 const prog=parseLogic(Object.values(scripts).join('\n'));
 const state={life:1,shield:0,level:3,count:2,clock:16,events:{'sofrer dano':2},points:0};
 runLogic(prog.coletar,state);
 assert.equal(state.points,0);
 state.count++;
 runLogic(prog.coletar,state);
 assert.equal(state.points,150);assert.equal(state.shield,2);
 runLogic(prog['sofrer dano'],state);
 assert.equal(state.shield,6);
 runLogic(prog.passar,state);assert.equal(state.points,275);
 state.clock=42;runLogic(prog.passar,state);
 assert.equal(state.points,295);
 runLogic(parseLogic('function aoColetar(){pontos += 4 / 0; vidas += 1000; escudo += 5000;}').coletar,state);
 assert.equal(state.points,295);assert.equal(state.life,4);assert.equal(state.shield,10);
 for(const source of ['console.log(1)','function aoColetar(){while(true){}}','function aoPassar(){vidas = 3;}','function aoPassar(){pontos += window.abc;}','function aoColetar(){pontos += fn();}','function aoPassar(){pontos += 1.5;}','function constructor(){}',scripts.combo+scripts.combo])
  assert.throws(()=>parseLogic(source));
});
test('O código do autor é compilado para instruções no pacote, sem script bruto',()=>{
 const project={...fresh(),logic:scripts.combo+'\n// palavraSomenteNoEditor'};
 const result=compile(project);
 assert.ok(!result.standalone.includes('palavraSomenteNoEditor'));
 assert.equal(result.files['eventos.txt'],project.logic);
 assert.ok(result.files['src/logic.js'].includes('function runLogic'));
});
test('Bônus de passagem é preservado ao trocar de fase',()=>{
 const config=runtimeConfig({...fresh('coleta'),goal:1,logic:'function aoPassar(){vidas += 1; escudo += 3;}'});
 const g=createSimulation(config);
 Object.assign(g.state.player,g.state.crystals[0]);g.step(1/60);
 Object.assign(g.state.player,g.state.portal);g.step(1/60);
 const next=createSimulation(config,2,g.state.points,g.state.nextReward);
 assert.equal(next.state.life,4);assert.equal(next.state.shield,3);
});

import {verifyLayout,buildLayout} from '../src/studio/layout.js';
import {readProjectFile} from '../src/studio/project-import.js';
import {matchProject,resumeCommand} from '../src/studio/chat.js';

test('Mapa manual mantém posições e não permite objetivos bloqueados',()=>{
 const grid=Array(45).fill('.');
 grid[0]='P';grid[8]='E';grid[16]='G';grid[22]='C';
 const layout=grid.join(''),s=validate({...fresh('coleta'),chapters:{1:{layout}}});
 const {state}=createSimulation(runtimeConfig(s));
 assert.equal(state.target,1);
 assert.equal(state.player.x,108);
 assert.equal(state.crystals[0].x,480);
 assert.deepEqual(readDesign(makeDocument(s),fresh()).project.chapters,s.chapters);
 grid[1]=grid[9]='B';
 assert.throws(()=>verifyLayout(grid.join(''),'coleta'),/isolado/);
 assert.throws(()=>verifyLayout('P'.repeat(45),'coleta'));
 assert.throws(()=>verifyLayout(layout,'sobrevivencia'));
 assert.throws(()=>verifyLayout(layout,'plataforma'));
});
test('Caminhos do mapa acessíveis em 10 mil níveis densos',()=>{
 for(let seed=1;seed<=5000;seed++)for(const kind of ['coleta','sobrevivencia']){
  const target=seed%12+1,layout=buildLayout(kind,{seed,pressure:10,target});
  const result=verifyLayout(layout,kind);
  assert.equal(result.gems,kind==='coleta'?target:4);
  assert.ok(result.guards>=1);
 }
});
test('Importa ZIP local com dados íntegros e recusa pacote danificado',async()=>{
 const s=propose('jogo de corrida com 5 fases e tema neon');
 const zip=downloadPackage(compile(s));
 assert.deepEqual(await readProjectFile(new File([zip],'modelo.zip')),s);
 assert.deepEqual(await readProjectFile(new File([serialize(s)],'projeto.json')),s);
 const data=new Uint8Array(await zip.arrayBuffer());
 const index=Buffer.from(data).indexOf(Buffer.from('"format": "jarvis-studio"'));
 assert.ok(index>0);data[index+1]^=1;
 for(const bytes of [data,data.slice(0,-1),data.slice(0,10),new Uint8Array(56)]){
  await assert.rejects(readProjectFile(new File([bytes],'modelo.zip')));
 }
});
test('Continuação por nome não aplica alterações implícitas ou ambíguas',()=>{
 const input='Continue o jogo Costa Turbo e adicione 2 fases';
 assert.equal(studioIntent(input).mode,'edit');
 const request=resumeCommand(input);
 const game=fresh('corrida'),site={...fresh('portfolio'),title:game.title};
 const shelf=[game,site].map(project=>({history:[{project}]}));
 assert.equal(matchProject(shelf,request).length,1);
 assert.equal(propose(request.change,game).stages,5);
 assert.equal(game.stages,3);
 assert.equal(matchProject([...shelf,shelf[0]],request).length,2);
 assert.equal(resumeCommand('Continue o jogo Costa Turbo e publique'),null);
});
test('Comandos de site preservam o modelo e editam dados específicos',()=>{
 const s=fresh('cardapio');
 const updated=propose('adicione produto Trufa | Doces | Cacau | 5,90',s);
 assert.equal(updated.kind,s.kind);assert.equal(siteItems(updated).at(-1).cents,590);
 assert.equal(propose('botão para Ver ofertas',updated).cta,'Ver ofertas');
 assert.equal(propose('contato: exemplo@example.com',s).contact,'exemplo@example.com');
 assert.throws(()=>validate({...s,photos:{hero:'data:text/plain;base64,SG9sYQ=='}}));
 assert.throws(()=>validate({...s,photos:{0:'data:image/webp;base64,AAAA'}}));
});

import {publicPage,publicPackage} from '../src/studio/showcase.js';
import {story} from '../src/studio/narrative.js';

test('Proposta aceita números por extenso, roteiro e mudanças visuais',()=>{
 const s=propose('Crie um jogo de corrida chamado Pista Azul, com quatro fases, carro amarelo, chuva e protagonista Luan.');
 assert.equal(s.stages,4);assert.equal(s.weather,'chuva');assert.equal(s.skin,'#ffcf34');assert.equal(story(s).hero,'Luan');
 const updated=propose('Adicione duas fases',s);
 assert.equal(updated.stages,6);
 const doc=makeDocument(updated),restored=readDesign(doc,fresh('coleta')).project;
 assert.equal(restored.skin,s.skin);assert.equal(restored.hero,s.hero);assert.equal(restored.weather,s.weather);
 assert.match(doc,/Plano de produção/);
 assert.throws(()=>validate({...s,skin:'url(e)' }));
});
test('A página pública exclui notas do editor e preserva as chamadas para jogar',async()=>{
 const s={...fresh(),notes:'Somente no projeto',title:'<teste>'};
 const photo='data:image/png;base64,YWJjZA==';
 const html=publicPage(s,photo);
 assert.ok(html.includes('&lt;teste&gt;')&&html.includes('href="jogar.html"'));
 assert.ok(!html.includes(s.notes));
 assert.ok(!publicPage(s,photo,true).includes('href="jogar.html"'));
 assert.throws(()=>publicPage(s,'javascript:alert(1)'));
 const bytes=await publicPackage(s,photo).arrayBuffer();
 assert.equal(new DataView(bytes).getUint16(bytes.byteLength-12,true),2);
 assert.ok(!new TextDecoder().decode(bytes).includes(s.notes));
});
test('Cardápio de pizzaria usa o produto solicitado',()=>{
 const s=propose('Crie um site para uma pizzaria chamada Casa da Massa');
 assert.equal(s.kind,'cardapio');assert.equal(s.title,'Casa da Massa');
 assert.match(compile(s).standalone,/Margherita/);
});
test('Dobro de cristais só vale na fase premiada',()=>{
 const config=runtimeConfig({...fresh('coleta'),goal:1});
 for(const [value,score] of [[true,200],[false,100]]){
  const game=createSimulation(config,1,0,{double:value});
  Object.assign(game.state.player,game.state.crystals[0]);
  game.step(1/60);
  assert.equal(game.state.points,score);
 }
});
test('O formato inicial do estúdio abre sem perder parâmetros',()=>{
 const s=fresh('corrida'),legacy={...s};
 for(const key of ['skin','weather','rewards','hero','premise','ending','photos'])delete legacy[key];
 assert.deepEqual(validate(legacy),s);
});
