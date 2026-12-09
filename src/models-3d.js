// CP33: local model inventory and bounded geometric preview, no remote asset loading.
const MAX=128*1024*1024,MAX_JSON=8*1024*1024,MAX_ITEMS=50000;
const COMPONENT={5120:1,5121:1,5122:2,5123:2,5125:4,5126:4},TYPES={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16};
const int=(v,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=0&&v<=max;
function arr(j,k){const a=j[k]??[];if(!Array.isArray(a)||a.length>MAX_ITEMS)throw Error('Lista glTF inválida: '+k);return a;}
export function parseGLB(bytes){
 if(!(bytes instanceof Uint8Array)||bytes.length<20||bytes.length>MAX)throw Error('GLB inválido ou acima de 128 MiB');
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 if(v.getUint32(0,true)!==0x46546c67||v.getUint32(4,true)!==2||v.getUint32(8,true)!==bytes.length)throw Error('Cabeçalho GLB 2.0 inválido');
 let p=12,json=null,bin=null;
 while(p<bytes.length){if(p+8>bytes.length)throw Error('Chunk incompleto');const len=v.getUint32(p,true),type=v.getUint32(p+4,true);p+=8;if(len%4||p+len>bytes.length)throw Error('Chunk inválido');
 if(json===null&&type!==0x4e4f534a)throw Error('Primeiro chunk deve ser JSON');
 if(type===0x4e4f534a){if(json!==null||len>MAX_JSON)throw Error('Chunk JSON inválido');json=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(p,p+len)).trim());}
 else if(type===0x004e4942){if(bin!==null)throw Error('BIN duplicado');bin=bytes.subarray(p,p+len);}p+=len;}
 if(!json)throw Error('JSON ausente');return {json,bin};
}
export function primitiveTriangles(mode,n){if(!int(n,100000000))throw Error('Contagem inválida');return mode===4?Math.floor(n/3):mode===5||mode===6?Math.max(0,n-2):0;}
export function inspectGLTF(j,bin=null){
 if(!j||typeof j!=='object'||j.asset?.version!=='2.0')throw Error('Somente glTF 2.0');
 const access=arr(j,'accessors'),views=arr(j,'bufferViews'),buffers=arr(j,'buffers'),meshes=arr(j,'meshes'),nodes=arr(j,'nodes'),materials=arr(j,'materials'),textures=arr(j,'textures'),images=arr(j,'images'),animations=arr(j,'animations'),skins=arr(j,'skins');
 const warnings=[],used=new Set(),note=t=>{if(warnings.length<100&&!warnings.includes(t))warnings.push(t);};
 let declaredBufferBytes=0;
 for(const b of buffers){if(!int(b?.byteLength,2**31))throw Error('Buffer inválido');declaredBufferBytes+=b.byteLength;}
 for(const v of views){if(!int(v?.buffer,buffers.length-1)||!int(v.byteOffset??0)||!int(v.byteLength)||(v.byteOffset??0)+v.byteLength>buffers[v.buffer].byteLength)throw Error('bufferView fora dos limites');}
 if(bin&&(!buffers[0]||buffers[0].uri!==undefined||buffers[0].byteLength>bin.length||bin.length-buffers[0].byteLength>3))throw Error('BIN incompatível com buffer declarado');
 let vertices=0,triangles=0,primitives=0,indexed=0,attributeBytes=0;
 function accessor(i){if(!int(i,access.length-1))throw Error('Índice de accessor inválido');const a=access[i];if(!int(a?.count,100000000)||!COMPONENT[a.componentType]||!TYPES[a.type])throw Error('Accessor inválido');
 if(!used.has(i)){used.add(i);attributeBytes+=a.count*COMPONENT[a.componentType]*TYPES[a.type];}
 if(a.bufferView!==undefined){if(!int(a.bufferView,views.length-1))throw Error('Accessor sem bufferView válido');const v=views[a.bufferView],item=COMPONENT[a.componentType]*TYPES[a.type],stride=v.byteStride??item,offset=a.byteOffset??0;if(!int(offset)||!int(stride,252)||stride<item||(a.count?offset+(a.count-1)*stride+item:offset)>v.byteLength)throw Error('Accessor fora do bufferView');}
 if(a.sparse)note('Accessors esparsos: prévia parcial; memória estimada em formato denso.');return a;}
 const meshStats=[];
 for(const [mi,m] of meshes.entries()){if(!Array.isArray(m?.primitives)||m.primitives.length>MAX_ITEMS)throw Error('Malha inválida');let mv=0,mt=0;
 for(const p of m.primitives){if(++primitives>MAX_ITEMS)throw Error('Primitivas demais');if(!p.attributes||!Object.hasOwn(p.attributes,'POSITION')){note('Primitiva sem POSITION; ignorada.');continue;}const pos=accessor(p.attributes.POSITION);if(pos.type!=='VEC3')throw Error('POSITION inválido');let n=pos.count;
 for(const [key,id] of Object.entries(p.attributes)){const a=accessor(id);if(a.count!==pos.count)note('Contagem de atributo divergente: '+key);}
 for(const target of p.targets??[])for(const id of Object.values(target))accessor(id);
 if(p.indices!==undefined){const a=accessor(p.indices);if(a.type!=='SCALAR'||![5121,5123,5125].includes(a.componentType))throw Error('Índices inválidos');n=a.count;indexed++;}
 const mode=p.mode??4;if(!int(mode,6))throw Error('Modo de primitiva inválido');if(mode===4&&n%3)note('Primitiva TRIANGLES com contagem não múltipla de 3.');
 if(p.material!==undefined&&!int(p.material,materials.length-1))note('Material referenciado não encontrado.');
 const t=primitiveTriangles(mode,n);mv+=pos.count;mt+=t;
 }vertices+=mv;triangles+=mt;meshStats.push({mesh:mi,name:String(m.name??'').slice(0,100),vertices:mv,triangles:mt});}
 let nodeTriangles=0,meshNodes=0;for(const n of nodes){if(n.mesh===undefined)continue;if(!int(n.mesh,meshStats.length-1)){note('Nó referencia malha inexistente.');continue;}meshNodes++;nodeTriangles+=meshStats[n.mesh].triangles;}
 const external=images.filter(i=>typeof i.uri==='string'&&!i.uri.startsWith('data:')).length+buffers.filter(i=>typeof i.uri==='string'&&!i.uri.startsWith('data:')).length;
 if(external)note('Recursos externos não carregados; inventário apenas declarativo.');
 const extensions=Array.isArray(j.extensionsUsed)?j.extensionsUsed.slice(0,100):[];if(extensions.some(e=>/draco|meshopt/i.test(e)))note('Geometria compactada: contagens declaradas; prévia pode omitir malhas.');
 const imageRefs=new Map();for(const t of textures){if(int(t.source,images.length-1))imageRefs.set(t.source,(imageRefs.get(t.source)||0)+1);}
 const repeatedImageRefs=[...imageRefs.values()].filter(n=>n>1).length;
 const suggestions=[];if(triangles>100000)suggestions.push('Avaliar LOD por distância e simplificação com comparação visual.');if(materials.length>20)suggestions.push('Revisar materiais e draw calls; compartilhar materiais compatíveis.');if(images.length>10)suggestions.push('Medir resolução e VRAM das texturas; avaliar KTX2 e atlas conforme uso.');if(meshNodes>meshes.length)suggestions.push('Verificar oportunidades de instancing sem prejudicar culling.');if(!extensions.some(e=>/draco|meshopt/i.test(e)))suggestions.push('Avaliar compressão meshopt/Draco após benchmark de carregamento e qualidade.');
 return {format:'glTF 2.0',meshes:meshes.length,primitives,indexedPrimitives:indexed,vertices,triangles,meshNodes,nodeTriangles,materials:materials.length,textures:textures.length,images:images.length,animations:animations.map(a=>({name:String(a?.name??'').slice(0,100),channels:Array.isArray(a?.channels)?a.channels.length:0})),skins:skins.length,declaredBufferBytes,estimatedGeometryAttributeBytes:attributeBytes,repeatedImageRefs,externalResources:external,extensions,largestMeshes:meshStats.sort((a,b)=>b.triangles-a.triangles).slice(0,20),warnings,suggestions,limitations:'Vértices somados por primitiva; triângulos por malha e por nó (todos os nós, não cena ativa). Memória é estimativa de atributos geométricos densos, sem texturas, animações, alinhamento, driver ou cópias. Sem validação completa da especificação.'};
}
export function inspectOBJ(text){
 if(typeof text!=='string'||text.length>MAX_JSON)throw Error('OBJ acima de 8 MiB de texto');
 const points=[],faces=[],materials=new Set(),libs=new Set(),warnings=[];let triangles=0,polygons=0,normals=0,uvs=0,invalidFaces=0,degenerateFaces=0;
 for(const raw of text.split(/\r?\n/)){const line=raw.split('#')[0].trim();if(!line)continue;const [cmd,...a]=line.split(/\s+/);
 if(cmd==='v'){if(points.length>=500000)throw Error('Vértices demais');const p=a.slice(0,3).map(Number);if(p.length!==3||p.some(x=>!Number.isFinite(x)))throw Error('Vértice inválido');points.push(p);}
 else if(cmd==='vn')normals++;else if(cmd==='vt')uvs++;else if(cmd==='usemtl')materials.add(a.join(' '));else if(cmd==='mtllib')libs.add(a.join(' '));
 else if(cmd==='f'){if(++polygons>500000||a.length>10000)throw Error('Faces demais ou muito grandes');const ids=a.map(x=>{const s=x.split('/')[0];if(!/^-?[1-9]\d*$/.test(s))return -1;const n=Number(s);return n>0?n-1:points.length+n;});
 if(ids.length<3||ids.some(i=>!int(i,points.length-1))){invalidFaces++;continue;}if(new Set(ids).size!==ids.length)degenerateFaces++;
 triangles+=ids.length-2;if(faces.length<2000)faces.push(ids.slice(0,64));}
 }
 if(invalidFaces)warnings.push('Faces com índices inválidos: '+invalidFaces);if(degenerateFaces)warnings.push('Faces com índices repetidos: '+degenerateFaces);if(!normals)warnings.push('Normais não declaradas.');
 return {report:{format:'OBJ',vertices:points.length,triangles,polygons,normals,uvs,materials:materials.size,externalMaterialLibraries:libs.size,invalidFaces,degenerateFaces,estimatedPositionBytes:points.length*12,warnings,suggestions:['Avaliar triangulação, materiais, LOD e conversão para glTF/GLB quando apropriado.'],limitations:'Triângulos estimados por n-2 por face válida; não comprova triangulação correta de faces côncavas. MTL não carregado; memória de posições em float32 apenas.'},preview:{points,faces}};
}
export function previewGLB(j,bin){
 if(!bin)return null;const points=[],faces=[],views=j.bufferViews??[],access=j.accessors??[];
 for(const m of j.meshes??[])for(const p of m.primitives??[]){if(points.length>=12000||faces.length>=2000)break;if((p.mode??4)!==4||p.extensions?.KHR_draco_mesh_compression)continue;const a=access[p.attributes?.POSITION],v=views[a?.bufferView];if(!a||!v||a.sparse||a.componentType!==5126||a.type!=='VEC3'||v.buffer!==0||v.extensions?.EXT_meshopt_compression)continue;
 const n=Math.min(a.count,12000-points.length),base=points.length,d=new DataView(bin.buffer,bin.byteOffset,bin.byteLength),start=(v.byteOffset??0)+(a.byteOffset??0),stride=v.byteStride??12;if(start+(n? (n-1)*stride+12:0)>bin.length)continue;
 for(let i=0;i<n;i++){const o=start+i*stride,p=[d.getFloat32(o,true),d.getFloat32(o+4,true),d.getFloat32(o+8,true)];points.push(p.every(Number.isFinite)?p:[0,0,0]);}
 if(p.indices===undefined){for(let i=0;i+2<n&&faces.length<2000;i+=3)faces.push([base+i,base+i+1,base+i+2]);}
 else{const ia=access[p.indices],iv=views[ia?.bufferView],size=COMPONENT[ia?.componentType];if(!ia||!iv||ia.sparse||iv.buffer!==0||iv.extensions?.EXT_meshopt_compression||![1,2,4].includes(size))continue;const off=(iv.byteOffset??0)+(ia.byteOffset??0),st=iv.byteStride??size,get=o=>size===1?d.getUint8(o):size===2?d.getUint16(o,true):d.getUint32(o,true);for(let i=0;i+2<Math.min(ia.count,18000)&&faces.length<2000;i+=3){if(off+(i+2)*st+size>bin.length)break;const ids=[get(off+i*st),get(off+(i+1)*st),get(off+(i+2)*st)];if(ids.every(x=>x<n))faces.push(ids.map(x=>base+x));}}
 }return points.length?{points,faces}:null;
}
export async function readModel(file){
 if(!file||file.size<1||file.size>MAX)throw Error('Modelo inválido ou acima de 128 MiB');
 const ext=file.name.split('.').pop().toLowerCase();
 if(ext==='glb'){const {json,bin}=parseGLB(new Uint8Array(await file.arrayBuffer()));return {report:inspectGLTF(json,bin),preview:previewGLB(json,bin)};}
 if(file.size>MAX_JSON)throw Error('Modelo textual acima de 8 MiB');
 const text=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());
 if(ext==='gltf')return {report:inspectGLTF(JSON.parse(text)),preview:null};if(ext==='obj')return inspectOBJ(text);throw Error('Use GLB, glTF ou OBJ');
}
