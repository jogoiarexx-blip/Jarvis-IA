export const LOCAL_ORIGIN='http://127.0.0.1:8765';
export function parseVideoChat(input,pending=null){
 const text=String(input||'').trim();
 const links=[...text.matchAll(/https?:\/\/[^\s<>"']+/gi)].map(m=>m[0].replace(/[),.!?;]+$/,''));
 const valid=links.filter(link=>{
  try{const u=new URL(link);return u.protocol==='https:'&&!u.username&&!u.password&&['youtube.com','www.youtube.com','m.youtube.com','music.youtube.com','youtu.be'].includes(u.hostname.toLowerCase());}catch{return false;}
 });
 const formats=[...new Set((text.toLowerCase().match(/\bmp[34]\b/g)||[]))];
 const asks=/\b(?:baix(?:ar|e|a|o)|download|converta|converter|extra(?:ir|ia)|salv(?:ar|e)|transform(?:ar|e))\b/i.test(text);
 const response=text.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[.!?]+$/,'').trim();
 if(pending&&/^(?:nao|cancelar?|pare|esquece|deixa (?:pra la|quieto)|desisti)$/.test(response))
  return {message:'Cancelei o pedido de vídeo pendente.',pending:null};
 if((pending||valid.length)&&/\b(?:nao|n|nn|naum|nunca|nem|cancelar?|sem)\b/.test(response.replace(/https?:\/\/\S+/g,'')))
  return /\b(?:baixar|baixe|mp[34]|download|video)\b/.test(response)?{message:'Não iniciei o download.',pending:null}:null;
 if(pending&&!links.length&&!/^(?:(?:quero|pode ser|prefiro|baixar|baixe|baixa|em|o formato|formato|no formato) +){0,3}mp[34](?: (?:ou|e) mp[34])?(?:,? (?:por favor|pfv))?$/.test(response)&&!(/\byou\s*tube\b/i.test(text)&&asks))return null;
 if(pending?.url&&valid.length&&!formats.length)pending=null;
 if(!valid.length&&!pending&&!asks)return null;
 if(!valid.length&&!pending&&!(/\byou\s*tube\b/i.test(text)&&asks))return null;
 if(valid.length>1)return {message:'Envie apenas um link do YouTube por vez.',pending:null};
 if(links.length&&!valid.length)return {message:'Envie um link válido do YouTube.',pending:null};
 const url=valid[0]||pending?.url||null;
 if(formats.length>1)return {message:'Escolha um formato por vez: MP3 ou MP4.',pending:{url}};
 const format=formats[0]||pending?.format||null;
 if(!url)return {message:'Envie o link do vídeo do YouTube.',pending:{format}};
 if(!format)return {message:'Quer baixar em MP3 (áudio) ou MP4 (vídeo)?',pending:{url}};
 return {url,format,pending:null};
}
export function cloudSettings(storage=globalThis.localStorage){
 try{return {url:storage.getItem('jarvis-download-api')||'',token:storage.getItem('jarvis-download-token')||''};}catch{return {url:'',token:''};}
}
export async function requestVideoDownload(url,format,{origin=globalThis.location?.origin,fetcher=globalThis.fetch,settings=cloudSettings(),saveFile=saveBrowserFile}={}){
 const local=origin===LOCAL_ORIGIN;
 if(!local&&!settings.url)throw Error('O serviço de download online ainda não foi configurado. Abra a Central de conversões para informar o endereço e a chave do servidor.');
 let endpoint='/api/download',headers={'Content-Type':'application/json'};
 if(!local){
  let api;try{api=new URL(settings.url);}catch{throw Error('Endereço do servidor inválido.');}
  if(api.protocol!=='https:'||api.username||api.password||api.search||api.hash)throw Error('Informe um endereço HTTPS válido para o servidor.');
  if(!settings.token)throw Error('Informe a chave de acesso do servidor na Central de conversões.');
  endpoint=api.href.replace(/\/$/,'')+'/api/download';headers.Authorization='Bearer '+settings.token;
 }
 let response;
 try{response=await fetcher(endpoint,{method:'POST',headers,body:JSON.stringify({url,format})});}
 catch{throw Error('Não foi possível conectar ao serviço de download. Verifique o endereço e tente novamente.');}
 if(!response.ok){let data;try{data=await response.json();}catch{}throw Error(data?.message||'Não foi possível concluir o download.');}
 if(local){const data=await response.json();return data.message||'Download concluído.';}
 const blob=await response.blob();
 if(!blob.size)throw Error('O servidor retornou um arquivo vazio.');
 saveFile(blob,'jarvis-video.'+format);
 return 'Download concluído! O arquivo '+format.toUpperCase()+' foi enviado ao navegador.';
}
function saveBrowserFile(blob,name){
 const objectUrl=URL.createObjectURL(blob),a=document.createElement('a');a.href=objectUrl;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(objectUrl),60000);
}
