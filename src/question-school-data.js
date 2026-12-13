// Supervised question-form curriculum. Only question prefixes, never personal chat.
const rows=o=>Object.freeze(Object.entries(o).flatMap(([mode,phrases])=>phrases.map(prefix=>Object.freeze({prefix,mode}))));
export const QUESTION_TRAIN=rows({
 normal:['o que é','oq é','o q é','o que significa','qual o significado de','me explica','me explique','me fala sobre','como funciona','pra que serve','para que serve','qual a função de'],
 practice:['como usar','como aplicar','como utilizar','como usar na prática','como aplicar na prática','me dá um exemplo de','me dê um exemplo de','qual a aplicação de','como aproveito','me mostre um exemplo de','como trabalhar com','como coloco em prática'],
 limits:['quais os limites de','quais as limitações de','qual o limite de','quais as desvantagens de','quais os riscos de','quais os problemas de','qual a desvantagem de','quais são os limites de','quais são as limitações de','o que pode dar errado com'],
 sources:['quais as fontes sobre','quais as referências de','onde estudar','onde aprender sobre','onde encontrar documentação de','qual a documentação de','me mostre fontes sobre','quais são as fontes de','onde leio sobre','onde consultar referências de'],
 unknown:['execute','apague','publique','crie','converta','não use','não quero','faça isso com','qual o preço de','quanto custa','qual é melhor','compare','preciso instalar','me ajuda com','quero comprar','mude','se eu usar','será que','como corrigir','como alterar','quero saber tudo e depois publicar']
});
export const QUESTION_TEST=rows({
 normal:['oq significa','qual é o significado de','me conta sobre','pra que é usado'],
 practice:['como posso usar','como posso aplicar','me dá um exemplo prático de','qual é a aplicação de'],
 limits:['quais são as desvantagens de','qual é o limite de','quais são os riscos de','quais são os problemas de'],
 sources:['onde posso estudar','onde posso aprender sobre','onde acho documentação de','quais são as referências de'],
 unknown:['não aplique','publique agora','me ajuda a criar','qual é o preço de','quanto custa usar','compare com','se eu quiser usar','converta e publique']
});
