// Bounded symbolic solver: no evaluation of user code.
export function solveProblem(p){
 if(!p||typeof p!=='object')return null;
 const n=k=>{const v=p[k];if(typeof v!=='number'||!Number.isFinite(v)||v<0||v>1e9)throw Error('Entrada inválida: '+k);return v;};
 let value,unit,steps,check;
 switch(p.kind){
 case 'preload':{const v=n('kmh'),t=n('seconds'),m=n('margin');value=v/3.6*t+m;unit='m';steps=['Converter km/h para m/s','Multiplicar pela latência','Somar margem'];check=value>=m&&Math.abs((value-m)*3.6-v*t)<1e-5;break;}
 case 'texture':{const w=n('width'),h=n('height'),c=n('count');if(![w,h,c].every(Number.isInteger)||!w||!h||!c)throw Error('Dimensões inválidas');value=w*h*c*4/1048576;unit='MiB';steps=['Calcular pixels','Multiplicar por quatro bytes e quantidade','Converter para MiB'];check=Number.isFinite(value)&&value>0;break;}
 case 'frame':{const fps=n('fps'),used=n('used');if(!fps)throw Error('FPS inválido');value=1000/fps-used;unit='ms';steps=['Calcular orçamento de quadro','Subtrair custo serial'];check=Math.abs(value+used-1000/fps)<1e-5;break;}
 case 'logic':{if(typeof p.a!=='boolean'||typeof p.b!=='boolean'||!['and','or','implies'].includes(p.op))throw Error('Proposição inválida');value=p.op==='and'?p.a&&p.b:p.op==='or'?p.a||p.b:!p.a||p.b;unit='';steps=['Aplicar tabela-verdade'];check=typeof value==='boolean';break;}
 default:return null;
 }if(!check||typeof value==='number'&&!Number.isFinite(value))throw Error('Autocrítica: resultado inválido');return {value,unit,steps,verified:true,assumptions:'Modelo simplificado; sem medições reais.'};
}
export function planTasks(tasks){if(!Array.isArray(tasks)||tasks.length>100)throw Error('Plano inválido');const map=new Map();for(const t of tasks){if(typeof t.id!=='string'||!t.id||map.has(t.id)||!Array.isArray(t.depends))throw Error('Tarefa inválida');map.set(t.id,t);}const done=new Set(),active=new Set(),order=[];function visit(id){if(done.has(id))return;if(active.has(id)||!map.has(id))throw Error('Ciclo ou dependência ausente');active.add(id);for(const d of map.get(id).depends)visit(d);active.delete(id);done.add(id);order.push(id);}for(const id of map.keys())visit(id);return {order,authorized:false};}
function legacyReply(input){if(typeof input!=='string'||input.length>500)return null;const m=input.trim().match(/^(?:jarvis,?\s+)?calcular pré-carregamento: (\d+(?:[.,]\d+)?) km\/h, (\d+(?:[.,]\d+)?) s, (\d+(?:[.,]\d+)?) m$/i);if(!m)return null;const [kmh,seconds,margin]=m.slice(1).map(x=>Number(x.replace(',','.')));const r=solveProblem({kind:'preload',kmh,seconds,margin});return {text:'Raciocínio simbólico I07: '+r.value.toFixed(2)+' m. '+r.steps.join('; ')+'. '+r.assumptions,goal:input};}

export function reasoningReply(input){
 const old=legacyReply(input);if(old)return old;
 if(typeof input!=='string'||input.length>500)return null;
 const q=input.trim().normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/^jarvis,?\s+/,'');
 const num=s=>Number(s.replace(',','.'));let m,p;
 if(m=q.match(/^qual (?:a|o) (?:distancia de )?pre-carregamento (?:para|a) (\d+(?:[.,]\d+)?) km\/h,? (?:com )?(\d+(?:[.,]\d+)?) s (?:de latencia )?e (\d+(?:[.,]\d+)?) m de margem\??$/))p={kind:'preload',kmh:num(m[1]),seconds:num(m[2]),margin:num(m[3])};
 else if(m=q.match(/^quanto (?:de )?memoria (?:ocupam|ocupa) (\d+) texturas? rgba8 de (\d+)\s*[x×]\s*(\d+) sem mipmaps\??$/))p={kind:'texture',count:num(m[1]),width:num(m[2]),height:num(m[3])};
 else if(m=q.match(/^qual (?:a )?margem (?:de quadro )?para (\d+(?:[.,]\d+)?) fps com (\d+(?:[.,]\d+)?) ms (?:de custo serial|usados)\??$/))p={kind:'frame',fps:num(m[1]),used:num(m[2])};
 else return null;
 const r=solveProblem(p);return {text:'Raciocínio simbólico I08: '+r.value.toFixed(2)+' '+r.unit+'. '+r.steps.join('; ')+'. '+r.assumptions,goal:input};
}
