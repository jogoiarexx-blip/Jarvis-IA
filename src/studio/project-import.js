import {crc32} from '../java-game-generator.js';
import {deserialize} from './model.js';

// Only the fixed, stored ZIP format produced by zipGeneratedFiles. Do not unpack
// project code or treat HTML, paths, or build scripts as instructions.
export async function readProjectFile(file){
 if(!file||file.size>5*1024*1024)throw Error('Use um ZIP do Estúdio de até 5 MB ou o projeto.json.');
 if(!/\.zip$/i.test(file.name)){
  if(file.size>1300000)throw Error('JSON de projeto grande demais.');
  return deserialize(await file.text());
 }
 const bytes=new Uint8Array(await file.arrayBuffer());
 const view=new DataView(bytes.buffer),u16=i=>view.getUint16(i,true),u32=i=>view.getUint32(i,true);
 const fail=()=>{throw Error('ZIP incompatível ou danificado. Abra o ZIP original do Estúdio ou o arquivo projeto.json.');};
 const end=bytes.length-22;
 if(end<0||u32(end)!==0x06054b50||u16(end+20)||u32(end+4))fail();
 const count=u16(end+10),dir=u32(end+16);
 if(!count||count>32||u16(end+8)!==count||dir+u32(end+12)!==end)fail();
 const decoder=new TextDecoder('utf-8',{fatal:true});
 let pos=dir,project=null;
 for(let i=0;i<count;i++){
  if(pos+46>end||u32(pos)!==0x02014b50)fail();
  const length=u16(pos+28),next=pos+46+length+u16(pos+30)+u16(pos+32);
  if(!length||length>128||next>end)fail();
  const filename=decoder.decode(bytes.subarray(pos+46,pos+46+length));
  if(filename==='projeto.json'){
   const n=u32(pos+24),start=u32(pos+42),crc=u32(pos+16);
   if(project||n>1300000||!n||n!==u32(pos+20)||u16(pos+10)!==0||u16(pos+8)!==0x800)fail();
   if(start+30+length>dir||u32(start)!==0x04034b50||u32(start+14)!==crc||
     u16(start+6)!==0x800||u16(start+8)!==0||u32(start+18)!==n||u32(start+22)!==n||
     u16(start+26)!==length||u16(start+28)!==0)fail();
   const offset=start+30+length;
   if(offset+n>dir||decoder.decode(bytes.subarray(start+30,offset))!==filename)fail();
   const data=bytes.subarray(offset,offset+n);
   if(crc32(data)!==crc)fail();
   project=deserialize(decoder.decode(data));
  }
  pos=next;
 }
 if(pos!==end||!project)fail();
 return project;
}
