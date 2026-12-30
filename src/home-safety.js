// Start with observations and reversible checks. Never size a structure or walk
// the user through live electrical work or a gas repair.
export function hazard(q){
 if(/\b(?:jogo|codigo|simulador|ficcao|personagem)\b/.test(q)&&!/\b(?:sinto|estou sentindo|aqui em casa|na minha casa|na cozinha)\b/.test(q))return null;
 let text,source;
 const gas='Corpo de Bombeiros de MG — Cartilha de dicas preventivas sobre botijão de gás';
 const structure='Defesa Civil de Blumenau — Cartilha Condomínio Resiliente';
 const electricity='Prefeitura de São Paulo — Prevenção e combate a incêndios';
 if(/\b(?:(?:cheiro|odor) (?:forte |estranho )?de gas|gas (?:esta |ta )?vazando|vazamento de gas|botijao vazando|vaza gas|vazando gas)\b/.test(q))
  source=gas, text='Saia do local com as outras pessoas. Não acenda chamas, não toque em interruptores nem use telefone dentro do ambiente. Já em local seguro, chame os Bombeiros pelo 193 no Brasil. Não tente reparar nem testar o vazamento.';
 else if(/\b(?:rachaduras?|trincas?|desabamento|cedendo|estalos na laje|laje (?:esta |ta )?estalando|parede inclinada|teto caindo)\b/.test(q)&&/\b(?:casa|chao|terreno|parede|teto|pilar|viga|laje|muro|estrutura|desabamento)\b/.test(q))
  source=structure, text='Se houver estalos, deformação ou abertura crescente, saia do imóvel e afaste as pessoas. De um lugar seguro, chame a Defesa Civil (199) ou os Bombeiros (193) no Brasil. Não cubra a abertura nem tente escorar a estrutura por conta própria. Peça uma inspeção presencial.';
 else if(/\b(?:tomada|fiacao|disjuntor|quadro eletrico|choque eletrico|chuveiro eletrico|torneira eletrica|resistencia (?:de|do) chuveiro|fio desencapado|curto circuito|rede eletrica)\b/.test(q)&&!/tomada de decis/.test(q))
  source=electricity, text='Pare de usar o circuito. Não toque em fios, partes molhadas ou pessoas ainda em contato com a eletricidade. Não religue o disjuntor repetidamente. Afaste-se e chame um eletricista habilitado. Se houver fumaça, faíscas ou vítima, ligue 193 no Brasil de um lugar seguro.';
 else if(/\b(?:dimensionar|calcular|fazer|construir|derrubar|remover|quebrar|dimensionamento|tamanho|espessura|profundidade|ferro|ferragem)\b/.test(q)&&/\b(?:laje|pilar|fundacao|sapata|viga|parede estrutural|muro de arrimo|alicerce)\b/.test(q))
  text='Não é seguro definir medidas, armaduras ou demolição só pelo chat. Peça avaliação de um engenheiro habilitado antes de intervir. Reúna planta existente, medidas, uso pretendido, fotos e informações sobre o solo para a visita.';
 if(source)text+='\n\nReferência de prevenção — '+source+'. Orientação geral, sem inspeção do local.';
 return text?{topic:'Segurança em casa',text}:null;
}
