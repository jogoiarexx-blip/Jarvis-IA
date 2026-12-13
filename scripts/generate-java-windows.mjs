// Only the deterministic native template and bounded configuration are accepted.
import {mkdirSync,writeFileSync,existsSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {planJavaGame,generateJavaGame} from '../src/java-game-generator.js';
const e=process.env;
const genre=e.JARVIS_GENRE||'exploracao';
const defaults={exploracao:6,sobrevivencia:20,corrida:60,plataforma:1};
const numeric=(v,fallback)=>v==null||v===''?fallback:/^\d+$/.test(v)?Number(v):NaN;
const spec={title:e.JARVIS_TITLE||'Aurora Java',genre,goal:numeric(e.JARVIS_GOAL,defaults[genre]),difficulty:numeric(e.JARVIS_DIFFICULTY,2),seed:numeric(e.JARVIS_SEED,42)};
const result=generateJavaGame(spec,planJavaGame(spec),true),root='generated-java-game';
if(existsSync(root))throw Error('Pasta de saída já existe');
mkdirSync(root);
for(const [path,content] of Object.entries(result.files)){const dest=join(root,path);mkdirSync(dirname(dest),{recursive:true});writeFileSync(dest,content);}
console.log('WINDOWS_BUILD_SPEC '+JSON.stringify(result.plan.spec));
