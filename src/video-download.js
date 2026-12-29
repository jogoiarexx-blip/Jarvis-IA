export const LOCAL_ORIGIN='http://127.0.0.1:8765';
export function parseVideoChat(input,pending=null){
 const text=String(input||'').trim();
 const links=[...text.matchAll(/https?:\/\/[^\s<>"']+/gi)].map(m=>m[0].replace(/[),.!?;]+$/,''));
 const valid=links.filter(link=>{
  try{const u=new URL(link);return u.protocol==='https:'&&!u.username&&!u.password&&['youtube.com','www.youtube.com','m.youtube.com','music.youtube.com','youtu.be'].includes(u.hostname.toLowerCase());}catch{return false;}
 });
 const formats=[...new Set((text.toLowerCase().match(/\bmp[34]\b/g)||[]))];
 const asks=/\b(?:baix(?:ar|e|a|o)|download|converta|converter|extra(?:ir|ia)|salv(?:ar|e)|transform(?:ar|e))\b/i.test(text);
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
export async function requestVideoDownload(url,format,{origin=globalThis.location?.origin,fetcher=globalThis.fetch}={}){
 if(origin!==LOCAL_ORIGIN)throw Error('Para baixar, inicie o Jarvis local e abra http://127.0.0.1:8765. Consulte BAIXAR-VIDEOS.md.');
 let response;
 try{response=await fetcher('/api/download',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({url,format})});}
 catch{throw Error('Não foi possível conectar ao Jarvis local. Verifique se o servidor está aberto.');}
 let data;try{data=await response.json();}catch{throw Error('Resposta inválida do Jarvis local.');}
 if(!response.ok)throw Error(data.message||'Não foi possível concluir o download.');
 return data.message||'Download concluído.';
}
