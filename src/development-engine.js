// CP6: supervised, deterministic development coordinator. Never executes imported code.
import {analyzeGdd} from './gdd-understanding.js';
import {planJavaGame,generateJavaGame,zipJavaGame} from './java-game-generator.js';
import {planNativeGame,generateNativeGame,zipNativeGame} from './native-game-generator.js';
import {decodeForge} from './gameforge-bridge.js';
import {createReview} from './gameforge-exchange.js';
const norm=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
const supported={java:['exploracao','sobrevivencia','corrida','plataforma'],native:['coleta','sobrevivencia']};
const defaults={exploracao:6,coleta:8,sobrevivencia:20,corrida:60,plataforma:1};
const platforms=['windows','web','arm'];
export function recommendBuild({gdd,platform='windows',existingWeb=false,priority='leveza',genre='coleta'}){
 if(!platforms.includes(platform)||!['leveza','funcionalidades'].includes(priority)||typeof existingWeb!=='boolean'||!Object.hasOwn(defaults,genre))throw Error('Escolhas inválidas');
 const analysis=analyzeGdd(gdd,{name:'GDD.md'});
 // A vocabulary mention is not a requirement: report as review item, including negation.
 const rules=[['3d',/\b(3d|three\.js|mundo aberto|open world|tridimensional)\b/,'3D/mundo aberto'],['network',/\b(multiplayer|cooperativo|online|p2p)\b/,'Rede/multiplayer'],['audio',/\b(audio|musica|som|sound)\b/,'Áudio'],['save',/\b(save|salvamentos?|persistencia|inventario|economia)\b/,'Persistência/economia/inventário'],['controller',/\b(gamepad|controle fisico|joystick|touch|mobile)\b/,'Controles adicionais'],['campaign',/\b(campanha|missoes|narrativa|cutscenes?)\b/,'Campanha/narrativa']];
 const mentions=rules.flatMap(([id,re,label])=>{const rows=analysis.rows.filter(r=>re.test(norm(r.text+' '+r.section)));return rows.length?[{id,label,refs:rows.slice(0,8).map(r=>({line:r.line,text:r.text,flags:r.flags})),status:'revisar; não comprovado'}]:[];});
 let target='review',reason='Requer outro pipeline; não há gerador compatível.';
 if(platform==='web'){target='web-review';reason='Preservar ou gerar web no fluxo existente; sem exportação nativa nesta etapa.';}
 else if(platform==='arm'){target='arm-review';reason='ARM exige toolchain, ABI, backend e testes no dispositivo; nenhum EXE ARM disponível.';}
 else if(existingWeb){target='web-desktop';reason='Preservar build web existente via Electron; não reescrever em Java/C++.';}
 else if(priority==='leveza'&&supported.native.includes(genre)){target='native';reason='Protótipo 2D C++20/Win32, sem JVM ou Chromium.';}
 else if(supported.java.includes(genre)||genre==='coleta'){target='java';reason='Java2D oferece quatro gêneros e recorde local; runtime incluído na distribuição Windows.';}
 const gaps=mentions.map(m=>({id:m.id,label:m.label,refs:m.refs,note:m.id==='save'&&target==='java'?'Apenas recorde local; demais requisitos não cobertos.':'Requer implementação ou confirmação; não entregue pelo template.'}));
 if(analysis.truncated)gaps.push({id:'sample',label:'GDD com detalhes omitidos da amostra',refs:[],note:'Revisar documento completo; a análise não garante cobertura.'});
 return {version:1,target,reason,platform,existingWeb,priority,genre,gddTitle:analysis.title,examined:analysis.scan.examined,gaps,scope:'Somente protótipo 2D de template ou roteiro para build existente. Não implementa GDD integral, não executa comandos nem publica.'};
}
export function prepareDevelopment(input){
 const recommendation=recommendBuild(input);
 let plan=null;
 if(['java','native'].includes(recommendation.target)){
  const engineGenre=recommendation.target==='java'&&input.genre==='coleta'?'exploracao':input.genre;
  const spec={title:input.title,genre:engineGenre,goal:input.goal??defaults[input.genre],difficulty:input.difficulty,seed:input.seed};
  plan=recommendation.target==='java'?planJavaGame(spec):planNativeGame(spec);
 }
 return {version:1,recommendation,plan};
}
export function exportDevelopment(input,review,approved){
 if(approved!==true)throw Error('Confirme explicitamente o protótipo e os limites.');
 const fresh=prepareDevelopment(input);
 if(JSON.stringify(fresh)!==JSON.stringify(review))throw Error('Plano alterado; revise novamente.');
 if(!fresh.plan)throw Error('Este destino possui somente roteiro; não há geração automática.');
 const {spec}=fresh.plan;
 const native=fresh.recommendation.target==='native';
 const project=native?generateNativeGame(spec,fresh.plan,true):generateJavaGame(spec,fresh.plan,true);
 return {project,blob:native?zipNativeGame(project):zipJavaGame(project),filename:native?'jarvis-native-game.zip':'jarvis-java-game.zip'};
}
const diagnostics=[
 ['MSVC-C2664',/\berror C2664\b/i,'MSVC: tipo de argumento incompatível','Confira assinatura e tipo real do argumento. Para APIs Win32 W, confira Unicode/LPCWSTR e constantes MAKEINTRESOURCEW. Não faça cast arbitrário.'],
 ['MSVC-C1083',/\berror C1083\b/i,'MSVC: arquivo/include não encontrado','Confira caminhos de include e dependências declaradas no CMake; não baixe DLLs aleatórias.'],
 ['LINK-LNK2019',/\b(?:error|fatal error) LNK(?:2019|2001)\b/i,'MSVC: símbolo não resolvido','Confira implementação, assinatura, arquitetura e target_link_libraries.'],
 ['CPP-INCLUDE',/\bfatal error: .*?(?:No such file or directory|file not found)/i,'C/C++: header ausente','Confira nome, include e toolchain; reproduza a compilação mínima.'],
 ['CPP-LINK',/\bundefined reference to\b/i,'Linker: referência indefinida','Confira definição e biblioteca/target, ordem de link quando relevante.'],
 ['JAVA-SYMBOL',/\berror:\s*cannot find symbol\b/i,'javac: símbolo desconhecido','Confira import, pacote, assinatura e classpath; corrija o primeiro diagnóstico relevante.'],
 ['JAVA-TYPE',/\berror:\s*incompatible types\b/i,'javac: tipos incompatíveis','Compare tipo declarado e expressão; não force conversão sem validar semântica.'],
 ['JAVA-VERSION',/\b(?:UnsupportedClassVersionError|invalid source release|release version \d+ not supported)\b/i,'Java: incompatibilidade de versão','Compare java/javac -version, JDK 21 e versão de destino.'],
 ['WIX',/\b(?:WiX 3\.x|candle\.exe|light\.exe)\b.*(?:ausente|not found|missing|configure|instale)|(?:instale|missing|not found).*WiX/i,'jpackage: possível pré-requisito WiX','Verifique WiX 3.x e PATH para JDK 21; teste app-image separadamente.'],
 ['CMAKE',/\bCMake Error\b/i,'CMake: configuração ou geração falhou','Leia a primeira mensagem completa, confira toolchain, diretórios e targets.'],
 ['WEB-MIME',/Expected a JavaScript-or-Wasm module script|strict MIME type checking/i,'Web: módulo servido com MIME incorreto','Confira extensão, bundle compilado e Content-Type. Não desative webSecurity.'],
 ['SMOKE',/\b(?:Window smoke failed|Falha do smoke desktop|Timeout do launcher)\b/i,'Smoke: launcher falhou','Inspecione stderr e relatório real; reproduza em ambiente isolado antes de alterar código.']
];
export function diagnoseBuildLog(log){
 if(typeof log!=='string'||!log.trim()||log.length>100000||log.includes('\0'))throw Error('Log vazio ou acima de 100 mil caracteres.');
 const findings=[],seen=new Set();const lines=log.split(/\r?\n/);
 for(let i=0;i<lines.length;i++){const line=lines[i].replace(/\x1b\[[0-9;]*m/g,'');for(const [id,re,title,proposal] of diagnostics){if(seen.has(id)||!re.test(line))continue;seen.add(id);findings.push({id,line:i+1,title,proposal,acceptance:'Reproduzir a falha, aplicar alteração revisada e repetir build/testes; exigir novo resultado real.'});}}
 return {version:1,findings,lines:lines.length,status:findings.length?'diagnósticos candidatos':'sem diagnóstico reconhecido',warning:'Nenhum resultado de build inferido; padrões podem aparecer em exemplos ou comandos. Log bruto não é exportado nem executado.'};
}
export async function forgeDevelopmentReview(raw,review,diagnosis){
 const source=decodeForge(raw);
 if(source.ignored.length||!source.projectId||!source.files['game.js']||!source.files['style.css'])throw Error('Backup incompleto ou com arquivos não reconhecidos.');
 // Recompute from the backup's own GDD; user choices are explicit, not instructions from the file.
 const gdd=source.gdd||source.files['GDD_original.md'];
 const rec=recommendBuild({gdd,platform:review.recommendation.platform,existingWeb:true,priority:review.recommendation.priority,genre:review.recommendation.genre});
 const tasks=[{id:'BUILD-PLAN',priority:'P1',task:rec.reason,source:'GDD do backup; planejamento de build',acceptance:'Revisar requisitos, gerar build em ambiente isolado e verificar launcher, controles e saves.'}];
 for(const gap of rec.gaps.slice(0,12))tasks.push({id:'GDD-'+gap.id,priority:'P1',task:'Revisar '+gap.label+': '+gap.note,source:gap.refs.length?'GDD linhas '+gap.refs.map(x=>x.line).join(', '):'GDD (amostra)',acceptance:'Confirmar requisito e implementar/testar separadamente.'});
 // A pasted log is not authenticated or linked to this backup. Keep it out of the exchange.
 if(diagnosis?.findings?.length)tasks.push({id:'BUILD-LOG-REVIEW',priority:'P2',task:'Verificar se o log de compilação fornecido pertence a esta revisão antes de propor correções.',source:'Log local não vinculado',acceptance:'Confirmar SHA do build e reproduzir o erro; nenhum diagnóstico aplicado.'});
 return createReview({assetProjectId:source.projectId,name:source.name,gdd:source.gdd,instruction:source.instruction,files:source.files},tasks);
}
