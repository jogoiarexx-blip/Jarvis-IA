import {train} from './semantic-net.js';
import {curriculum} from './lesson-search.js';
import {validatePersonal} from './semantic-search.js';
self.onmessage=e=>{
 try{
  const m=train(curriculum(),validatePersonal(e.data),(epoch,epochs)=>postMessage({epoch,epochs}));
  postMessage({model:m},[m.a.buffer,m.b.buffer]);
 }catch(err){postMessage({error:err.message});}
};
