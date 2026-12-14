// Export a small, dependency-free Node toolkit. These strings are files for the
// recipient's project. They are never evaluated by the studio.
export function sourceKit(names,kind){
 const paths=names.map(n=>'src/'+n);
 const packageJson={
  name:'jarvis-studio-export',private:true,version:'1.0.0',
  scripts:{test:'node --test tests/export.test.mjs',build:'node build.mjs'},
  engines:{node:'>=20'}
 };
 const bundle=[
  "import {readFileSync,writeFileSync} from 'node:fs';",
  "import {fileURLToPath} from 'node:url';",
  "import {spawnSync} from 'node:child_process';",
  "export const files = "+JSON.stringify(paths,null,2)+";",
  "const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');",
  "export function build(){",
  " let html=read('index.html');",
  " const css=read('style.css');",
  " const link='<link rel=\"stylesheet\" href=\"./style.css\">';",
  " if(!html.includes(link)||/<\\/style/i.test(css))throw Error('Confira o link e o conteúdo do CSS.');",
  " html=html.replace(link,()=>'<style>\\n'+css+'\\n</style>');",
  " let position=0;",
  " for(const path of files){",
  "  const js=read(path);",
  "  const tag='<script src=\"./'+path+'\"></script>';",
  "  const index=html.indexOf(tag);",
  "  if(index<position||index!==html.lastIndexOf(tag)||/<\\/script/i.test(js))throw Error('Confira a inclusão de '+path);",
  "  const check=spawnSync(process.execPath,['--input-type=commonjs','--check'],{input:js,encoding:'utf8',timeout:15000});",
  "  if(check.status!==0)throw Error(path+' • '+(check.error?.message||check.stderr));",
  "  html=html.replace(tag,()=>'<script>\\n'+js+'\\n</script>');",
  "  position=index+1;",
  " }",
  " return html.replace(\"script-src 'self'; style-src 'self'\",\"script-src 'unsafe-inline'; style-src 'unsafe-inline'\");",
  "}",
  "if(process.argv[1]===fileURLToPath(import.meta.url)){",
  " const html=build();",
  " writeFileSync(new URL('offline.html',import.meta.url),html);",
  " console.log('offline.html atualizado • '+Buffer.byteLength(html)+' bytes');",
  "}"
 ].join('\n');
 const tests=[
  "import test from 'node:test';",
  "import assert from 'node:assert/strict';",
  "import {readFileSync} from 'node:fs';",
  "import {build,files} from '../build.mjs';",
  "test('Arquivos e configuração',()=>{",
  " const cfg=JSON.parse(readFileSync(new URL('../projeto.json',import.meta.url),'utf8'));",
  " assert.equal(cfg.format,'jarvis-studio');",
  " assert.equal(cfg.project.kind,"+JSON.stringify(kind)+");",
  " assert.ok(cfg.project.title.trim());",
  " assert.equal(files[0],'src/config.js');",
  " assert.equal(files.at(-1),'src/main.js');",
  "});",
  "test('Sintaxe e inclusão dos arquivos no HTML independente',()=>{",
  " const output=build();",
  " assert.match(output,/<!doctype html>/i);",
  " assert.ok(!output.includes('<script src='));",
  " assert.equal(output.split('<script>').length-1,files.length);",
  " assert.ok(output.includes(\"default-src 'none'\"));",
  "});"
 ].join('\n');
 return {'package.json':JSON.stringify(packageJson,null,2),'build.mjs':bundle,'tests/export.test.mjs':tests};
}
