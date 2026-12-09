export function transcript(event){return Array.from(event.results||[]).slice(event.resultIndex||0).filter(r=>r.isFinal).map(r=>r[0]?.transcript||'').join(' ').trim().slice(0,2000);}
export function voiceOptions(voices){return voices.filter(v=>/^pt(?:-|$)/i.test(v.lang)).sort((a,b)=>Number(b.lang.toLowerCase()==='pt-br')-Number(a.lang.toLowerCase()==='pt-br'));}
export function spokenText(s){return String(s).replace(/←/g,' porque ').replace(/\s+/g,' ').trim().slice(0,1800);}
