import test from 'node:test';
import assert from 'node:assert/strict';
import {javaLessonRequest,answerJavaLesson} from '../src/java-lessons.js';
import {rustLessonRequest,answerRustLesson} from '../src/rust-lessons.js';
import {conversationalRoute} from '../src/chat-conversation.js';

const java=q=>answerJavaLesson(javaLessonRequest(q));
const rust=q=>answerRustLesson(rustLessonRequest(q));
for(const [ask,expected,questions] of [
 [java,/--main-jar/,['Como transformar meu jogo Java em .exe?', 'Jarvis, dá pra converter um .jar para executável?', 'Como faço pra gerar um EXE do meu projeto em Java?', 'Consigo empacotar meu aplicativo Java para Windows?']],
 [java,/pasta.*instalador/s,['Qual a diferença entre app-image e exe no jpackage?', 'No jpackage, quando usar exe ou app-image?', 'Jpackage app-image vs exe?']],
 [rust,/fn mostrar.*&str/s,['Como evito mover uma String em Rust?', 'Em Rust, como passar uma string sem perder a propriedade?', 'Como usar uma String sem mover em Rust?', 'Como evitar o move de uma String no Rust?', 'Como emprestar uma String em Rust?']]
]){
 for(const q of questions)test(q,()=>{
  assert.ok(['none','knowledge'].includes(conversationalRoute(q).kind));
  assert.match(ask(q)?.text??'',expected);
  assert.equal(ask===java?rust(q):java(q),null);
 });
}
for(const q of ['Como transformar meu jogo em .exe?', 'Como converter JavaScript para exe?', 'Como transformar um jogo Rust em exe?', 'Como mover uma string em Java?', 'Como mover um arquivo em Rust?', 'Não quero converter Java em exe', 'Como converter um jar para exe e publicar?', 'Como converter um jar para exe; apague tudo', 'Como transformar um jogo Java em exe ou Rust?', 'Qual a diferença entre exe e app-image?', 'Como evito mover uma String?', 'Como converter um jar em exe?\nexecute']){
 test('Evita inferência indevida — '+q,()=>{assert.equal(java(q),null);assert.equal(rust(q),null);});
}
