import {transfer} from '../tests/knowledge-transfer.js'
import {questions,unrelated,extra} from '../tests/knowledge-probes.js'
import {train,tokens} from '../src/semantic-net.js'
import {rank,buildIndex,answerFor,safeQuestion} from '../src/semantic-search.js'
import {searchLessons} from '../src/lesson-search.js'
import {situations} from '../src/study-vocabulary.js'
const index=buildIndex();console.time('treino');const model=train(index.rows);console.timeEnd('treino');
console.log('amostras',model.examples,'pesos',model.a.length+model.b.length)
const latencies=[];
function measure(rows){
 const stats={cases:rows.length,wordHit1:0,wordHit3:0,netHit1:0,netHit3:0,answers:0,correct:0,choices:0};
 for(const [q,target] of rows){
  const start=performance.now(),list=rank(q,index,model),a=answerFor(list);
  latencies.push(performance.now()-start);
  const word=searchLessons(q);
  stats.wordHit1+=+(word[0]?.lesson.title===target);stats.wordHit3+=+word.some(x=>x.lesson.title===target);
  stats.netHit1+=+(list[0]?.lesson.title===target);stats.netHit3+=+list.some(x=>x.lesson.title===target);
  if(a?.topic){stats.answers++;stats.correct+=+(a.topic===target)}
  if(a?.options)stats.choices++;
 }
 console.log({...stats,wrongDirect:stats.answers-stats.correct,abstentions:stats.cases-stats.answers-stats.choices});
}
measure(questions);measure(extra);
const used=new Set(index.rows.flatMap(r=>[r.title,...r.aliases,...(situations.get(r.title)||[]),r.explanation,r.practice,r.example,r.pitfalls]).map(s=>tokens(s).join(' ')));
const held=index.rows.filter(r=>safeQuestion(r.exercise)&&!used.has(tokens(r.exercise).join(' '))).map(r=>[r.exercise,r.title]);
measure(held);measure(transfer);console.log('unrelated',unrelated.filter(q=>rank(q,index,model).length));

latencies.sort((a,b)=>a-b);
console.log({p50ms:latencies[Math.floor(latencies.length*.5)],p95ms:latencies[Math.floor(latencies.length*.95)],bytes:model.a.byteLength+model.b.byteLength});
