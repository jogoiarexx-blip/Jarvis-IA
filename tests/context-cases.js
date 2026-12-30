export const cases=[
 ["viagem","vou viajar 360 km de carro, quanto vou gastar de gasolina?","12 km/l","o litro custa R$ 5,80","e se for ida e volta?","dividir entre 4 pessoas","na verdade são 5 pessoas","confira sua resposta"],
 ["estudo","tenho 240 páginas para estudar em 7 dias, já li 35 páginas","corrigindo, tenho 5 dias","já li 250 páginas","o que falta?","quanto é 7 x 8?","retomar os estudos","verifique o resultado"],
 ["compra","quero comprar 3 cadeiras a 120 reais cada com 10% de desconto e frete de 25 reais, cabe no meu orçamento?","meu limite é 350 reais","e em 3 parcelas sem juros?","confere essa conta"],
 ["piso","piso numa sala de 5 por 3","o que falta para calcular o total?","cada caixa cobre 2 m²","a caixa custa 62 reais","confira sua resposta","e se custar 50?"],
 ["casa","quero construir uma casa num terreno de 10x20","o que falta para calcular o total?","a casa vai ter 80 m²","o preço por m² é 2.000 reais","confira sua resposta"],
 ["conta","quanto é (12 + 8) x 7?","confira sua resposta","e mais 4?"],
 ["etapas","divida a criação de um jogo em etapas","concluí 1","verifique o resultado"]
]
const amounts=[/348,00/,/69,60/,/5 pessoas/,/soma das partes/];
const study=[/205 páginas/,/5 — 41 páginas por dia/,/35 concluídas/];
const order=[/349,00/,/116,34/,/2 × R\$\s116,33/,/soma das partes/];
const expected=[
 [/360 km/,/km por litro/,/Faltam 2/],
 [/30 L/,/preço do litro/],
 [/174,00/,/30 L/,/5,80/],
 [/720 km/,/60 L/,/348,00/],
 [/4 pessoas/,/87,00/,/348,00/],
 amounts,amounts,
 [/205 páginas/,/30 páginas por dia/,/29 páginas por dia/],study,[/supera a meta/,/Mantive/,...study],study,
 [/resultado/,/56\b/],study,study,
 [/360,00/,/36,00/,/349,00/,/limite/],
 [/349,00/,/sobram R\$\s1,00/],order,order,
 [/15 m²/,/16,5 m²/],[/m²/,/preço/,/caixa/],[/9 caixas/,/16,5 m²/],[/9 caixas/,/558,00/],
 [/9 caixas cobrem 18 m²/,/16,5 m²/,/558,00/],[/450,00/,/economiza/,/108,00/],
 [/200 m²/,/terreno/i],[/área construída/,/terreno/,/\?/],[/200 m²/,/80 m²/],
 [/160\.000,00/,/80 m²/,/2\.000,00/],[/160\.000,00/,/80 m²/,/Recalculei/],
 [/resultado/,/140\b/],[/12 \+ 8 = 20/,/20 × 7 = 140/],[/resultado/,/144\b/],
 [/0 de 5/,/Protótipo de jogo/],[/1 de 5/,/Próxima tarefa — 2/],[/1 de 5/,/execução real/,/conferida por você/]
];
export function assess(answers){
 if(answers.length!==expected.length)throw Error('Bateria de contexto incompleta');
 return answers.flatMap((text,i)=>expected[i].every(p=>p.test(text))&&
  !(i<=1&&text.includes('R$'))&&!(i===25&&text.includes('R$'))&&
  !([5,6].includes(i)&&text.includes('87,00'))&&!/não foi possível concluir/i.test(text)?[]:[i]);
}
