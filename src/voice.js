export function transcript(event){return Array.from(event.results||[]).slice(event.resultIndex||0).filter(r=>r.isFinal).map(r=>r[0]?.transcript||'').join(' ').trim().slice(0,2000);}
export function voiceOptions(voices){return voices.filter(v=>/^pt(?:-|$)/i.test(v.lang)).sort((a,b)=>Number(b.lang.toLowerCase()==='pt-br')-Number(a.lang.toLowerCase()==='pt-br'));}
export function spokenText(s){return String(s).replace(/←/g,' porque ').replace(/\s+/g,' ').trim().slice(0,1800);}

// Split bounded responses into speech-friendly chunks without automatically reopening the microphone.
export function speechChunks(s){const t=String(s).replace(/←/g,' porque ').replace(/\s+/g,' ').trim().slice(0,4000),out=[];let rest=t;while(rest.length){if(rest.length<=450){out.push(rest);break;}let i=-1;for(const m of rest.slice(0,450).matchAll(/[.!?;](?=\s)/g)){if(m.index>=150)i=m.index+1;}if(i<1)i=rest.lastIndexOf(' ',450);if(i<1)i=450;out.push(rest.slice(0,i));rest=rest.slice(i).trimStart();}return out;}
