import {questions,unrelated,extra} from '../tests/knowledge-probes.js'
import {train,tokens} from '../src/semantic-net.js'
import {rank,buildIndex,answerFor,safeQuestion} from '../src/semantic-search.js'
import {searchLessons} from '../src/lesson-search.js'
import {situations} from '../src/study-vocabulary.js'
const index=buildIndex();console.time('treino');const model=train(index.rows);console.timeEnd('treino');
console.log('amostras',model.examples,'pesos',model.a.length+model.b.length)
function measure(rows){
 const stats={cases:rows.length,wordHit1:0,wordHit3:0,netHit1:0,netHit3:0,answers:0,correct:0,choices:0};
 for(const [q,target] of rows){
  const list=rank(q,index,model),word=searchLessons(q),a=answerFor(list);
  stats.wordHit1+=+(word[0]?.lesson.title===target);stats.wordHit3+=+word.some(x=>x.lesson.title===target);
  stats.netHit1+=+(list[0]?.lesson.title===target);stats.netHit3+=+list.some(x=>x.lesson.title===target);
  if(a?.topic){stats.answers++;stats.correct+=+(a.topic===target)}
  if(a?.options)stats.choices++;
 }
 console.log(stats);
}
measure(questions);measure(extra);
const used=new Set(index.rows.flatMap(r=>[r.title,...r.aliases,...(situations.get(r.title)||[]),r.explanation,r.practice]).map(s=>tokens(s).join(' ')));
const held=index.rows.filter(r=>safeQuestion(r.exercise)&&!used.has(tokens(r.exercise).join(' '))).map(r=>[r.exercise,r.title]);
measure(held);console.log('unrelated',unrelated.filter(q=>rank(q,index,model).length));
