// Author-created conversation curriculum. Topic-message pairs are separate from evaluation.
const rows=s=>Object.freeze(s.trim().split('\n').map(line=>{const [topic,message,label]=line.split('|');return Object.freeze({topic,message,label:['continuação','novo assunto','incerto'][Number(label)]});}));
export const DIALOGUE_TRAIN=rows(`
LOD|me dá um exemplo|0
|me dá um exemplo|2
GPU|fala mais sobre isso|0
|fala mais sobre isso|2
RAM|explica de um jeito q eu entenda|0
|explica de um jeito q eu entenda|2
cache|pode simplificar isso|0
|pode simplificar isso|2
KTX2|e isso melhora o fps?|0
|e isso melhora o fps?|2
shader|isso faz diferença no game?|0
|isso faz diferença no game?|2
GPU|ela melhora os jogos?|0
|ela melhora os jogos?|2
Git|me conta mais|0
|me conta mais|2
JSON|detalha mais|0
|detalha mais|2
FPS|explica melhor pfv|0
|explica melhor pfv|2
CPU|o q é GPU?|1
GPU|o q é GPU?|0
LOD|oq é textura?|1
textura|oq é textura?|0
RAM|pra que serve o SSD?|1
SSD|pra que serve o SSD?|0
Git|qual a diferença entre CPU e GPU?|1
GPU|agora quero falar de Git|1
LOD|não sei se era isso|2
cache|qualquer coisa|2
RAM|isso ou aquilo?|2
KTX2|e aquele outro?|2
CPU|hmm talvez|2
Git|faz isso|2
LOD|me ajuda|2
|me ajuda|2
GPU|qual o próximo?|2
|qual o próximo?|2
JSON|me explica isso aí|0
|me explica isso aí|2
shader|me mostra um exemplo prático|0
|me mostra um exemplo prático|2
`);
export const DIALOGUE_TEST=rows(`
VRAM|me explica de um jeito q eu entenda|0
|me explica de um jeito q eu entenda|2
mipmaps|pode dar mais detalhes|0
|pode dar mais detalhes|2
rollback|me dá um exemplo disso|0
|me dá um exemplo disso|2
GPU|e isso ajuda no fps?|0
|e isso ajuda no fps?|2
LOD|isso melhora o desempenho?|0
|isso melhora o desempenho?|2
SSD|oq é ram?|1
RAM|oq é ram?|0
SPU|pra que serve o Git?|1
Git|pra que serve o Git?|0
PPU|agora quero falar de texturas|1
VRAM|não sei qual era|2
rollback|qualquer coisa mesmo|2
mipmaps|e aquele negócio lá?|2
shader|faz isso pra mim|2
|faz isso pra mim|2
GPU|o q vc acha?|2
|o q vc acha?|2
JSON|me explica mais sobre isso|0
|me explica mais sobre isso|2
`);
