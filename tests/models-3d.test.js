import test from 'node:test';import assert from 'node:assert/strict';
import {parseGLB,inspectGLTF,inspectOBJ,primitiveTriangles,previewGLB} from '../src/models-3d.js';
const fixture={asset:{version:'2.0'},buffers:[{byteLength:36}],bufferViews:[{buffer:0,byteLength:36}],accessors:[{bufferView:0,componentType:5126,count:3,type:'VEC3'}],meshes:[{primitives:[{attributes:{POSITION:0}}]}],nodes:[{mesh:0},{mesh:0}],animations:[{name:'idle',channels:[]}]};
test('inventário glTF e instâncias',()=>{const a=inspectGLTF(fixture);assert.equal(a.vertices,3);assert.equal(a.triangles,1);assert.equal(a.nodeTriangles,2);assert.equal(a.estimatedGeometryAttributeBytes,36);assert.equal(a.animations[0].name,'idle');});
test('modos de primitiva',()=>{assert.equal(primitiveTriangles(4,9),3);assert.equal(primitiveTriangles(5,6),4);assert.equal(primitiveTriangles(1,6),0);});
test('recusa accessor fora dos limites',()=>{const x=structuredClone(fixture);x.accessors[0].count=4;assert.throws(()=>inspectGLTF(x));});
test('OBJ negativo e face inválida',()=>{const a=inspectOBJ('v 0 0 0\nv 1 0 0\nv 0 1 0\nf -3 -2 -1\nf 1 2 99');assert.equal(a.report.triangles,1);assert.equal(a.report.invalidFaces,1);assert.equal(a.preview.faces.length,1);});
test('prévia geométrica limitada',()=>{const bin=new Uint8Array(new Float32Array([0,0,0,1,0,0,0,1,0]).buffer);const a=previewGLB(fixture,bin);assert.deepEqual(a.faces,[[0,1,2]]);});
test('GLB cabeçalho inválido',()=>{assert.throws(()=>parseGLB(new Uint8Array(20)));});
