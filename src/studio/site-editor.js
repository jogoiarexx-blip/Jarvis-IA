import {validate,siteItems} from './model.js';
import {imageFromFile} from './site-images.js';

export function editSite(s,{make,button,dialog,close,apply}){
 const menu=s.kind==='cardapio';
 const rows=siteItems(s).map((item,i)=>({...item,photo:s.photos[i]||''}));
 const details=make('div',undefined,'catalogEdit');
 const picker=make('select');picker.setAttribute('aria-label','Cartão');
 const fields=make('div',undefined,'numbers');
 const widgets={};
 for(const [key,label,max] of [['title','Título',70],['category','Categoria',36],['description','Descrição',220],['price','Preço em R$',8]]){
  if(key==='price'&&!menu)continue;
  const row=make('label',label),el=make(key==='description'?'textarea':'input');
  if(key==='price')el.inputMode='decimal';
  el.maxLength=max;el.dataset.item=key;
  widgets[key]=el;row.append(el);fields.append(row);
 }
 let index=0,hero=s.photos.hero||'';
 const art=make('div',undefined,'mediaList'),actions=make('div',undefined,'actions');
 function error(text=''){document.getElementById('dialogError').textContent=text;}
 function pictures(){
  art.replaceChildren();
  for(const main of [true,false]){
   const wrap=make('div',undefined,'mediaSlot');
   const url=main?hero:rows[index].photo;
   const file=make('input');
   file.hidden=true;file.type='file';file.accept='image/png,image/jpeg,image/webp';
   const set=image=>{
    if(main)hero=image;else rows[index].photo=image;
    pictures();
   };
   file.onchange=async()=>{
    if(!file.files.length)return;
    const current=index;
    error('Preparando imagem local…');
    try{
     const photo=await imageFromFile(file.files[0],main);
     if(!wrap.isConnected||current!==index)return;
     set(photo);error();
    }catch(e){error(e.message);}
   };
   const name=main?'Capa do site':'Imagem do cartão';
   wrap.append(make('strong',name));
   if(url){
    const img=make('img');img.src=url;img.alt=name;
    wrap.append(img,button('Remover',()=>set(''),'small'));
   }
   wrap.append(file,button(url?'Trocar foto':'Usar foto',()=>file.click(),'small'));
   art.append(wrap);
  }
 }
 function paint(){
  picker.replaceChildren();
  rows.forEach((row,i)=>picker.add(new Option((i+1)+'. '+row.title,i)));
  picker.selectedIndex=index;
  for(const [key,el] of Object.entries(widgets))el.value=key==='price'?(rows[index].cents/100).toFixed(2).replace('.',','):rows[index][key];
  pictures();error();
 }
 function capture(){
  const update={...rows[index]};
  for(const [key,el] of Object.entries(widgets)){
   const value=el.value.trim();
   if(!value||/[|\n\r]/.test(value))throw Error('Preencha os campos sem barras verticais ou quebras de linha.');
   if(key==='price'){
    if(!/^\d{1,5}([,.]\d{1,2})?$/.test(value))throw Error('Preço inválido. Use 12,50.');
    update.cents=Math.round(Number(value.replace(',','.'))*100);
   }else update[key]=value;
  }
  rows[index]=update;
 }
 picker.onchange=()=>{
  try{capture();index=picker.selectedIndex;paint();}
  catch(e){picker.selectedIndex=index;error(e.message);}
 };
 function move(d){
  capture();
  const i=index+d;
  if(i<0||i>=rows.length)return;
  [rows[index],rows[i]]=[rows[i],rows[index]];
  index=i;paint();
 }
 actions.append(
  button('＋ Cartão',()=>{
   capture();if(rows.length>=24)throw Error('Até 24 itens por site.');
   rows.push({title:'Novo item',category:rows[index].category,description:'Descreva o item.',cents:0,photo:''});
   index=rows.length-1;paint();widgets.title.select();
  }),
  button('↑ Subir',()=>move(-1)),button('↓ Descer',()=>move(1)),
  button('Remover cartão',()=>{
   if(rows.length===1)throw Error('Mantenha pelo menos um item.');
   if(!confirm('Remover este cartão e a foto dele?'))return;
   rows.splice(index,1);index=Math.min(index,rows.length-1);paint();
  },'danger')
 );
 details.append(picker,actions,fields,art);
 const save=button('Aplicar conteúdo',()=>{
  capture();
  const photos=hero?{hero}:{};
  const items=rows.map((r,i)=>{
   if(r.photo)photos[i]=r.photo;
   const list=[r.title,r.category,r.description];
   if(menu)list.push((r.cents/100).toFixed(2).replace('.',','));
   return list.join(' | ');
  }).join('\n');
  const project=validate({...s,items,photos});
  apply(project);close();
 },'primary');
 dialog('Conteúdo do site',details,make('p','Fotos PNG, JPEG ou WebP são preparadas no seu dispositivo para uso offline. As fotos também entram nos arquivos exportados.','note'),save);
 paint();
}
