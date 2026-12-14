import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {prepareRepair,reviewRepair} from '../src/repair-cycle.js';
import {sha256} from '../src/code-patch.js';
const fixtures=[
  {
    "id": "pi",
    "label": "Constante Math.pi",
    "path": "game.mjs",
    "source": "const value = Math.pi;\nexport default value;\n",
    "expected": "import assert from 'node:assert/strict';import value from './game.mjs';assert.equal(value,Math.PI);"
  },
  {
    "id": "pi-mixed",
    "label": "Constante Math.Pi",
    "path": "game.mjs",
    "source": "const value = Math.Pi;\nexport default value;\n",
    "expected": "import assert from 'node:assert/strict';import value from './game.mjs';assert.equal(value,Math.PI);"
  },
  {
    "id": "e",
    "label": "Constante Math.e",
    "path": "game.mjs",
    "source": "const value = Math.e;\nexport default value;\n",
    "expected": "import assert from 'node:assert/strict';import value from './game.mjs';assert.equal(value,Math.E);"
  },
  {
    "id": "nan",
    "label": "Constante Number.Nan",
    "path": "game.mjs",
    "source": "const value = Number.Nan;\nexport default value;\n",
    "expected": "import assert from 'node:assert/strict';import value from './game.mjs';assert.ok(Number.isNaN(value));"
  },
  {
    "id": "infinity",
    "label": "Constante Number.positiveInfinity",
    "path": "game.mjs",
    "source": "const value = Number.positiveInfinity;\nexport default value;\n",
    "expected": "import assert from 'node:assert/strict';import value from './game.mjs';assert.equal(value,Infinity);"
  },
  {
    "id": "warn",
    "label": "Método console.warning",
    "path": "game.mjs",
    "source": "export function run(value){\n console.warning(value);\n}\n",
    "expected": "import assert from 'node:assert/strict';import {run} from './game.mjs';let seen=[];const old=console.warn;try{console.warn=x=>seen.push(x);run(42);assert.deepEqual(seen,[42]);}finally{console.warn=old;}"
  },
  {
    "id": "json",
    "label": "JSON com vírgulas finais",
    "path": "data.json",
    "source": "{\"items\":[1,2,],\"hp\":42,}\n",
    "expected": "import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';assert.deepEqual(JSON.parse(readFileSync(new URL('./data.json',import.meta.url),'utf8')),{items:[1,2],hp:42});"
  }
];

// No command-line source, uploaded files, environment-supplied commands or remote dependencies.
// Run only the audited, fixed fixtures embedded above. Child execution is not a generic sandbox.
export async function runRepairLab(){
 const dir=mkdtempSync(join(tmpdir(),'jarvis-repair-lab-'));const cases=[];
 try{for(const f of fixtures){
  const sourceFile=join(dir,f.path),testFile=join(dir,'check.mjs');
  writeFileSync(testFile,f.expected);
  const run=text=>{writeFileSync(sourceFile,text);const r=spawnSync(process.execPath,[testFile],{cwd:dir,env:{},encoding:'utf8',timeout:5000,maxBuffer:65536,windowsHide:true});if(r.error||r.signal||r.status===null)throw Error(f.id+' runner falhou');return {exit:r.status,stderr:String(r.stderr).slice(0,1200)};};
  const before=run(f.source);assert.notEqual(before.exit,0,f.id+' falha não reproduzida');
  const req={path:f.path,source:f.source,expectedJson:f.id==='json'?'{"items":[1,2],"hp":42}':''},plan=await prepareRepair(req),result=await reviewRepair(req,plan,{approved:true});
  assert.ok(result.candidate,f.id+' candidata rejeitada: '+JSON.stringify(result.report));assert.equal(result.report.rollbackVerified,true);
  const after=run(result.candidate);assert.equal(after.exit,0,f.id+' '+after.stderr);
  const restored=run(f.source);assert.equal(restored.exit,before.exit);assert.equal(await sha256(f.source),plan.baseSha256);
  cases.push({id:f.id,rule:plan.edits.map(e=>e.rule),baseSha256:plan.baseSha256,candidateSha256:plan.candidateSha256,beforeExit:before.exit,afterExit:after.exit,restoredExit:restored.exit,attempts:1,regression:'aprovada em fixture fixa',testSha256:await sha256(f.expected)});
 }
 return {format:'jarvis-repair-lab-v1',runtime:process.version,cases,scope:'Fixtures próprias, sem execução de código externo; não comprova correção de projetos arbitrários.'};
 }finally{rmSync(dir,{recursive:true,force:true});}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const report=await runRepairLab();console.log(JSON.stringify(report,null,2));console.error('REPAIR_LAB_OK '+report.cases.length);
}
