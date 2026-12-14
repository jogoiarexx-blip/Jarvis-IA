import {mkdirSync,writeFileSync,existsSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {planPolyGame,generatePolyGame} from '../src/poly-game.js';
const language=process.env.JARVIS_LANGUAGE||'rust',input={language,title:process.env.JARVIS_TITLE||'Arena Aurora',goal:Number(process.env.JARVIS_GOAL||4),difficulty:Number(process.env.JARVIS_DIFFICULTY||2),seed:Number(process.env.JARVIS_SEED||42)};
const r=generatePolyGame(input,planPolyGame(input),true),root='generated-poly-game';if(existsSync(root))throw Error('Diretório de saída já existe.');
for(const [name,content] of Object.entries(r.files)){const path=join(root,name);mkdirSync(dirname(path),{recursive:true});writeFileSync(path,content);}
console.log('POLY_GAME_GENERATED '+language);
