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
oq é shader|o que é vertex shader|0
o que é CPU|o que é RSX|0
como usar KTX2|não use KTX2|0
como usar LOD|como usar LOD e GPU|0
o que é zarg|o que é zarg 2|0
o que é cache|o que é banana|0
`);

export const PAIR_CONTRAST=rows(`
o que é shader|o que significa fragment shader|0
o que é shader|o que significa vertex shader|0
o que é vertex shader|o que é fragment shader|0
o que é culling|o que significa occlusion culling|0
o que é culling|o que significa frustum culling|0
o que é frustum culling|o que é occlusion culling|0
o que é rede neural|o que é MLP|0
o que é emulação|o que é HLE|0
o que é RAM|o que é RAM compartilhada|0
o que é GPU|o que é GPU dedicada|0
o que é textura|o que é textura comprimida|0
o que é código|o que é código compilado|0
o que é GPU|o que é processador gráfico|1
o que é LOD|o que é nível de detalhe|1
o que é shader|o que significa shaders|1
o que é culling|o que é técnica de culling|1
o que é vertex shader|qual o significado de vertex shader|1
o que é frustum culling|o que significa frustum culling|1
o que é glTF|o que significa gltf|1
como usar object pool|como aplicar pool de objetos|1
o que é FPS|o que significa frames por segundo|1
o que é SPU|o que significa SPU do PlayStation 3|1
o que é JSON|o que significa formato JSON|1
o que é AST|qual o significado de AST|1
`);
export const PAIR_FRESH=rows(`
qual o significado de shader|o que é fragment shader|0
oq é culling|qual o significado de frustum culling|0
como usar shader|como aplicar vertex shader|0
qual o significado de GPU|o que é GPU integrada|0
o que é RAM dedicada|o que significa RAM|0
o que é instancing|o que é draw call|0
o que é PPU|o que é SPU|0
o que é GLB|o que é glTF|0
o que é atlas de textura|como usar texture atlas|0
o que é módulo 10|o que é módulo 11|0
o que é GPU|o que é CPU e GPU|0
como usar LOD|não aplique LOD|0
o que significa CPU|qual o significado de processador|1
o que é frames por segundo|oq significa FPS|1
como usar instanciamento|como posso aplicar InstancedMesh|1
o que significa mipmapping|o que é mipmaps|1
o que é WebAssembly|qual o significado de wasm|1
o que é produto escalar|o que é matriz|0
pra que serve AST|para que serve árvore sintática abstrata|1
o que é vertex shader|oq significa vertex shader|1
o que é cache|qual o significado de cache|1
o que é VRAM|oq significa memória de vídeo|1
`);
