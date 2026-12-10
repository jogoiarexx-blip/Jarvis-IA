// Pinned parser library; source is treated as text and parsed only.
self.onmessage=async e=>{try{
 const {text,modes}=e.data;if(typeof text!=='string'||text.length>200000||!Array.isArray(modes)||!modes.length||modes.length>2||modes.some(m=>!['module','script'].includes(m)))throw Error('Entrada inválida');
 const {parse}=await import('https://cdn.jsdelivr.net/npm/acorn@8.15.0/dist/acorn.mjs');
 const results=modes.map(mode=>{try{parse(text,{ecmaVersion:'latest',sourceType:mode,allowHashBang:true,allowReturnOutsideFunction:mode==='script'});return {mode,valid:true,error:''};}catch(err){return {mode,valid:false,error:String(err.message||err).slice(0,300)};}});
 self.postMessage({ok:true,result:{engine:'Acorn 8.15.0 (Worker, sem execução)',modes:results}});
 }catch(err){self.postMessage({ok:false,error:String(err.message||err).slice(0,300)});}};
