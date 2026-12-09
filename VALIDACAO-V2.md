# Validação V2.0 — release candidate
A V2.0 contém CP21–40. O número de checkpoints não mede inteligência geral. O candidato não é uma certificação de compatibilidade completa.

## Correções CP40
- CSV com célula vazia única tem representação explícita; conversão CSV→XLSX conserva valores textuais, inclusive zeros à esquerda e decimais, sem ativar fórmulas. Edição/exportação interativa de planilha mantém cálculo anterior.
- Extensão incompatível com assinatura é recusada na central de conversões.
- Validação de PPTX em cadeia usa o título intermediário esperado, não o título obtido da saída.
- Cancelamento após validação final não retorna sucesso.
- Troca de aba cancelada restaura seletor; dados alterados invalidam gráficos; limpeza libera planilhas, imagens dos slides e resultados da sessão sem apagar memórias aprovadas.
- Ajustes de responsividade e bloqueio de limpeza do chat enquanto operação está pendente.

## Critérios para aceitação final
1. Todos os testes Node e contratos de IDs/ESM aprovados.
2. Smoke test Chromium: inicialização, navegação de todos os módulos, chat, CSV, análise estática, preview de slides, treino neural e conversão textual. Sem dependência de CDN neste smoke; se Chromium não estiver instalado, o teste será explicitamente ignorado.
3. Em navegador real, validar adicionalmente PDFs, DOCX, XLSX, PPTX, ZIP e mídia com codecs suportados, dispositivos móveis e backup/restore com dados de teste.
4. Medir memória e inicialização em aparelhos modestos; comparar fidelidade de imagens e áudio separadamente.
5. Não declarar criação autônoma de jogos, compreensão livre, OCR geral, reconhecimento de fala livre ou otimização automática de modelos como funcionalidade comprovada.
6. Bibliotecas de formato são carregadas de CDN; disponibilidade offline completa não garantida. GitHub exige credenciais e aprovação explícita.
7. Não publicar versão estável até confirmar os itens de validação real. A V3.0 pode começar sobre este candidato com regressões monitoradas.

## Evidências anteriores
CP37: 30/32 frases autorais de avaliação corretamente classificadas (incluindo rejeições); corpus pequeno.
CP39: 374→22 ms em 20 buscas sintéticas, 100 observações, resultados idênticos; não representa RAM ou desempenho global.
