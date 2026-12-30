export const CHAT_FILE_LIMIT=32*1024*1024;
// Extension-based hints only. File inspection and approval stay in the planner.
export function outputHints(file){
  const ext=file.name.split('.').pop().toLowerCase();
  const formats=/^(png|jpg|jpeg|webp|bmp|gif)$/.test(ext)?['PDF','WebP','PNG','JPEG']:
   /^(txt|md|pdf|docx)$/.test(ext)?['PDF','Word','TXT','HTML']:
   ext==='csv'?['Excel','JSON','HTML']:ext==='json'?['CSV','HTML']:ext==='xlsx'?['CSV']:
   ext==='glb'?['GLTF']:ext==='gltf'?['GLB']:ext==='pptx'?['TXT']:/^(aac|mp3|flac|ogg)$/.test(ext)?['WAV']:[];
  return formats.filter(f=>f.toLowerCase()!==ext&&!(f==='Word'&&ext==='docx')&&!(f==='JPEG'&&ext==='jpg'));
}
export function attachmentBlock(input){
 const q=input.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();
 if(/\b(?:nao|naum|n|nn|nunca|nem)\b/.test(q))return 'Há uma negação no pedido. Não preparei nenhum plano.';
 if(/\b(?:apague|apagar|exclua|excluir|deletar|delete|sobrescreva|sobrescrever|enviar|envie|publique|publicar)\b/.test(q))
  return 'Não posso apagar ou substituir o original nem fazer uma ação externa. Nenhum plano preparado. Peça só a operação local.';
 if(/\b(?:csv|xlsx|excel|pdf|txt|docx|word|webp|jpeg|jpg|png|html|json|mp4|wav) ou \w+/.test(q))
  return 'Escolha um único formato de saída entre as opções mencionadas.';
 return null;
}
