// Pares autorais separados por conjunto; equivalência é uma hipótese, nunca autorização.
const rows=s=>Object.freeze(s.trim().split('\n').map(l=>{const [a,b,y]=l.split('|');return Object.freeze({a,b,equivalent:y==='1'});}));
export const PAIR_TRAIN=rows(`
o que é GPU|o que significa processador gráfico|1
o que é LOD|qual o significado de nível de detalhe|1
o que é RAM|o que significa memória principal|1
o que é VRAM|o que significa memória de vídeo|1
o que é GLB|o que significa formato glb|1
o que é Git|qual o significado de Git|1
como usar mipmaps|como aplicar mipmapping|1
como usar atlas de textura|como aplicar texture atlas|1
como usar instancing|como aplicar InstancedMesh|1
pra que serve culling|para que serve técnica de culling|1
o que é shader|qual o significado de shaders|1
o que é WebAssembly|o que significa wasm|1
o que é CPU|o que significa processador|1
como usar object pooling|como aplicar pool de objetos|1
o que é JSON|qual o significado de JSON|1
o que é GPU|o que é CPU|0
o que é RAM|o que é VRAM|0
o que é GLB|o que é WebGL|0
o que é Git|o que é GitHub Pages|0
o que é LOD|como usar LOD|0
como usar mipmaps|quais os riscos de mipmaps|0
o que é GPU|não use GPU|0
o que é CPU|o que é CPU e GPU|0
o que é módulo 2|o que é módulo 3|0
como usar atlas de textura|como usar textura comprimida|0
o que é shader|o que é shader de vértice|0
o que é WebAssembly|execute WebAssembly|0
o que é FPS|qual o preço de GPU|0
o que é jogo|o que é receita|0
o que é cache|o que é disco|0
`);
export const PAIR_TEST=rows(`
oq significa GPU|o que é processador gráfico|1
o que é nível de detalhe|o que significa LOD|1
como posso utilizar InstancedMesh|como aplicar instanciamento|1
o que significa memória de vídeo|qual o significado de VRAM|1
como usar object pool|como utilizar reuso de objetos|1
o que é Web Worker|o que significa web workers|1
o que é AST|o que significa árvore sintática abstrata|1
pra que serve WebAssembly|para que serve wasm|1
o que é memória principal|o que é memória de vídeo|0
o que é LOD|quais as limitações de LOD|0
como usar Git|como usar GitHub Pages|0
o que é módulo 4|o que é módulo 44|0
o que é shader|o que é vertex shader|0
o que é CPU|o que é GPU|0
como usar KTX2|não use KTX2|0
como usar LOD|como usar LOD e GPU|0
o que é zarg|o que é zarg 2|0
o que é cache|o que é banana|0
`);
