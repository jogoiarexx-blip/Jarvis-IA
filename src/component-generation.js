// CP73: deterministic component synthesis from validated structured parameters.
import {inspectSyntax} from './ast-analysis.js';
import {validPath} from './code-audit.js';
export const COMPONENTS=Object.freeze([
 {id:'pool',label:'Pool de objetos',parameter:'Capacidade',min:1,max:10000,initial:64},
 {id:'cooldown',label:'Temporizador de recarga',parameter:'Duração em ms',min:1,max:3600000,initial:500},
 {id:'health',label:'Vida e dano',parameter:'Vida máxima',min:1,max:1000000,initial:100},
 {id:'inventory',label:'Inventário por quantidade',parameter:'Capacidade total',min:1,max:1000000,initial:30},
 {id:'state',label:'Máquina de estados',parameter:'Limite de transições por instância',min:1,max:1000000,initial:1000},
 {id:'lod',label:'Seletor de LOD com histerese',parameter:'Distância base',min:1,max:1000000,initial:50}
].map(Object.freeze));
const identifier=s=>{if(typeof s!=='string'||!/^[A-Za-z_][A-Za-z0-9_]{0,63}$/.test(s)||['constructor','prototype','__proto__','Object','Map','Set','Array','Number','Math','Error','TypeError','RangeError','Infinity','NaN','undefined'].includes(s))throw Error('Nome de exportação inválido ou reservado');return s;};
const templates={
 pool:(n,p)=>`export class ${n} {
  #free = []; #used = new Set(); #owned = new Set();
  constructor(factory, reset = () => {}) {
    if (typeof factory !== 'function' || typeof reset !== 'function') throw new TypeError('Callbacks inválidos');
    this.reset = reset;
    for (let i = 0; i < ${p}; i++) {
      const value = factory();
      if (!value || typeof value !== 'object' || this.#owned.has(value)) throw new TypeError('Factory deve produzir objetos únicos');
      this.#owned.add(value); this.#free.push(value);
    }
  }
  acquire() {
    const value = this.#free.pop();
    if (value === undefined) return null;
    this.#used.add(value); return value;
  }
  release(value) {
    if (!this.#used.has(value)) return false;
    this.reset(value); this.#used.delete(value); this.#free.push(value); return true;
  }
  get available() { return this.#free.length; }
  get inUse() { return this.#used.size; }
}
`,
 cooldown:(n,p)=>`export class ${n} {
  #remaining = 0;
  start() { this.#remaining = ${p}; }
  tick(dtMs) {
    if (!Number.isFinite(dtMs) || dtMs < 0) throw new RangeError('Delta inválido');
    this.#remaining = Math.max(0, this.#remaining - dtMs); return this.ready;
  }
  get ready() { return this.#remaining === 0; }
  get remaining() { return this.#remaining; }
}
`,
 health:(n,p)=>`export class ${n} {
  #value = ${p};
  #amount(x) { if (!Number.isFinite(x) || x < 0) throw new RangeError('Valor inválido'); return x; }
  damage(x) { this.#value = Math.max(0, this.#value - this.#amount(x)); return this.#value; }
  heal(x) { this.#value = Math.min(${p}, this.#value + this.#amount(x)); return this.#value; }
  get value() { return this.#value; }
  get max() { return ${p}; }
  get dead() { return this.#value === 0; }
}
`,
 inventory:(n,p)=>`export class ${n} {
  #items = new Map(); #total = 0;
  #check(id, count) {
    if (typeof id !== 'string' || !id.trim() || id.length > 100 || !Number.isSafeInteger(count) || count <= 0) throw new TypeError('Item ou quantidade inválidos');
  }
  add(id, count = 1) {
    this.#check(id, count);
    if (count > ${p} - this.#total) return false;
    this.#items.set(id, (this.#items.get(id) || 0) + count); this.#total += count; return true;
  }
  remove(id, count = 1) {
    this.#check(id, count);
    const before = this.#items.get(id) || 0;
    if (before < count) return false;
    if (before === count) this.#items.delete(id); else this.#items.set(id, before - count);
    this.#total -= count; return true;
  }
  quantity(id) { return this.#items.get(id) || 0; }
  get total() { return this.#total; }
}
`,
 state:(n,p)=>`export class ${n} {
  #current; #allowed = new Map(); #count = 0;
  constructor(initial, transitions) {
    if (typeof initial !== 'string' || !initial || !Array.isArray(transitions) || transitions.length > 1000) throw new TypeError('Estados inválidos');
    for (const pair of transitions) {
      if (!Array.isArray(pair) || pair.length !== 2 || pair.some(x => typeof x !== 'string' || !x)) throw new TypeError('Transição inválida');
      const [from,to] = pair;
      if (!this.#allowed.has(from)) this.#allowed.set(from,new Set());
      this.#allowed.get(from).add(to);
    }
    this.#current = initial;
  }
  transition(to) {
    if (this.#count >= ${p} || !this.#allowed.get(this.#current)?.has(to)) return false;
    this.#current = to; this.#count++; return true;
  }
  get current() { return this.#current; }
  get count() { return this.#count; }
}
`,
 lod:(n,p)=>`export class ${n} {
  #level = 0;
  update(distance) {
    if (!Number.isFinite(distance) || distance < 0) throw new RangeError('Distância inválida');
    const base = ${p}, far = base * 2;
    if (this.#level === 0 && distance > base * 1.1) this.#level = distance > far * 1.1 ? 2 : 1;
    else if (this.#level === 1) {
      if (distance < base * 0.9) this.#level = 0;
      else if (distance > far * 1.1) this.#level = 2;
    } else if (this.#level === 2 && distance < far * 0.9) this.#level = distance < base * 0.9 ? 0 : 1;
    return this.#level;
  }
  get level() { return this.#level; }
}
`
};
const contracts={
 pool:{api:['constructor(factory, reset?)','acquire(): object|null','release(value): boolean','available','inUse'],notes:'Factory deve retornar objetos distintos. Reset deve ser síncrono e não reentrante. Capacidade fixa; libere objetos após uso.'},
 cooldown:{api:['start()','tick(dtMs): boolean','ready','remaining'],notes:'Delta em milissegundos, fornecido pelo loop; nenhum timer em background.'},
 health:{api:['damage(x)','heal(x)','value','max','dead'],notes:'Cura pode reviver; adapte regras de morte do jogo separadamente.'},
 inventory:{api:['add(id,count?)','remove(id,count?)','quantity(id)','total'],notes:'Capacidade por quantidade, não por peso ou slots; sem persistência.'},
 state:{api:['constructor(initial, transitions)','transition(to)','current','count'],notes:'Transições declaradas pelo integrador; sem callbacks ou eventos automáticos.'},
 lod:{api:['update(distance): 0|1|2','level'],notes:'Apenas seleção de nível com histerese de 10%; não altera malhas nem mede FPS.'}
};
export function generateComponent({kind,name,path,parameter,existingPaths=[]}){
 const spec=COMPONENTS.find(c=>c.id===kind);if(!spec)throw Error('Componente não suportado');
 name=identifier(name);path=validPath(path);
 if(!/\.(?:js|mjs)$/.test(path))throw Error('Use extensão .js ou .mjs');
 if(!Number.isSafeInteger(parameter)||parameter<spec.min||parameter>spec.max)throw Error('Parâmetro fora dos limites');
 if(!Array.isArray(existingPaths)||existingPaths.length>256)throw Error('Inventário de caminhos inválido');
 const existing=new Set(existingPaths.map(p=>validPath(p).toLowerCase()));
 if(existing.has(path.toLowerCase()))throw Error('Caminho colide com arquivo existente; escolha outro');
 const code=templates[kind](name,parameter),syntax=inspectSyntax(path,code,{mode:'module'});
 if(!syntax.ok||syntax.limited||syntax.counts.imports!==0)throw Error('Falha na validação sintática do componente');
 return {kind,name,path,parameter,code,contract:contracts[kind],syntax:{parser:syntax.parser,ok:true,imports:syntax.counts.imports,exports:syntax.counts.exports},warning:'Componente gerado por modelo parametrizado, sem dependências. Sintaxe validada, integração e desempenho não comprovados. Nenhum arquivo existente alterado.'};
}
export function formatComponent(r){return r.path+' — export '+r.name+'\nParâmetro: '+r.parameter+'\nAPI: '+r.contract.api.join(' | ')+'\n'+r.contract.notes+'\n'+r.warning;}
