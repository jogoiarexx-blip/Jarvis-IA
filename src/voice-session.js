// CP84: bounded opt-in turn taking, no continuous microphone.
export function voiceSession(now=Date.now()){return {started:now,deadline:now+90000,turns:0,maxTurns:5};}
export function canListen(session,{now=Date.now(),visible=true,busy=false,draft='',attachment=false,enabled=true}={}){
 return !!session&&now<session.deadline&&session.turns<session.maxTurns&&visible&&!busy&&!draft.trim()&&!attachment&&enabled;
}
export function countVoiceTurn(session){return session?{...session,turns:session.turns+1}:null;}
export function collectRecognition(event,previous=new Map()){
 const next=new Map(previous),results=event.results||[],start=Math.max(0,event.resultIndex||0);
 for(let i=start;i<Math.min(results.length,128);i++){const row=results[i],text=String(row?.[0]?.transcript||'').trim().slice(0,2000);next.set(i,{text,final:!!row?.isFinal});}
 for(const i of next.keys())if(i>=results.length)next.delete(i);
 const rows=[...next].sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
 return {segments:next,final:rows.filter(r=>r.final).map(r=>r.text).join(' ').trim().slice(0,2000),interim:rows.filter(r=>!r.final).map(r=>r.text).join(' ').trim().slice(0,2000)};
}
