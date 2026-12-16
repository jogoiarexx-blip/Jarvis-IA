import {cityStorage,citySaves} from './city-save.js';
import {createWorld3d} from '../world3d-engine.js';
import {createDistrict} from './district.js';

export function connectCity(frame,spec){
 const codec=citySaves(spec,()=>createDistrict(spec,createWorld3d));
 const handle=cityStorage(codec,()=>localStorage);
 const {port1,port2}=new MessageChannel();
 port1.onmessage=e=>{
  const response=handle(e.data);
  if(response)port1.postMessage(response);
 };
 frame.contentWindow.postMessage('jarvis-city-v1','*',[port2]);
 return ()=>port1.close();
}
