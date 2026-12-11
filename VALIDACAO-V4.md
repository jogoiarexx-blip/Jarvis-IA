# JARVIS IA 0.8.0-beta.1 — CP90
## Notas da versão Beta e validação

A versão 4.0.0 foi proposta, mas não integrada à main. A reclassificação para Beta reflete a maturidade real do assistente. O nome deste arquivo é mantido por compatibilidade de links históricos.
Esta versão consolida os 40 checkpoints CP51–90. Assistente técnico local baseado em regras, memória, recuperação de conhecimento, pequenos modelos treináveis e ferramentas supervisionadas. Não é um LLM, não é equivalente ao ChatGPT e não cria jogos arbitrários autonomamente.

### Capacidades entregues
- Chat com histórico opcional, respostas ensinadas, contexto e consulta técnica com fontes.
- Classificadores locais, vetores de conhecimento e laboratórios neurais; ativação experimental depende dos gates existentes.
- Memória de projetos, divergências, lições, revisão, planejamento e agentes de leitura supervisionados.
- Auditoria estática JavaScript, arquitetura, componentes, propostas multifile e intérprete restrito.
- Protótipos 2D/3D parametrizados, campanhas em grade, auditoria de assets e comparação A/B declarada.
- Intercâmbio local de revisões com GameForge, tarefas JSON manuais para agentes externos, diagnóstico de emulação e análise multimodal limitada.
- Voz via navegador, sessão opcional limitada, backup V2 e restauração de V1.

### Evidências anteriores à revisão final
[CI CP89](https://github.com/jogoiarexx-blip/Jarvis-IA/actions/runs/48792001924): 519 testes aprovados, 196 verificações no Chromium, nenhuma falha ou skip. CP87: 249480 → 14985 bytes de buffers do corpus, sem quantização; não mede RAM total. CP56: 45/48 no corpus técnico, 32/32 legado, 11/16 desafio, gate reprovado. CP59 atenção inferior ao cosseno. Ver [auditoria](AUDITORIA-V4.md). Não confundir progresso de roadmap com precisão, cobertura integral ou teste externo.

### Como usar
Abra a raiz por HTTP local (por exemplo, `python -m http.server 8080`) ou o GitHub Pages quando publicado. Use navegador atualizado. Para testes, Node 22 e `npm test`; no CI Chromium é obrigatório. Antes de atualizar ou restaurar, exporte backup. V2 inclui respostas revisadas e feedback de patches; histórico de conversas segue separado. Não compartilhe backups contendo dados privados. Algumas ferramentas e voz podem depender de serviços do navegador ou bibliotecas externas; não há promessa de funcionamento totalmente offline.

### Critérios de liberação
1. Identidade 0.8.0-beta.1 consistente no pacote e interface.
2. Todos os testes do PR aprovados, Chromium obrigatório no CI, pelo menos 199 verificações de smoke.
3. Compatibilidade de backup V1/V2 demonstrada em testes.
4. Integrar à main somente após CI aprovado.
5. Conferir CI da main e publicação do GitHub Pages separadamente. Não declarar site atualizado sem verificar versão.
6. Não ativar CP56 automaticamente, nem diminuir gates para passar.
   
### Limites e trabalho futuro
Microfone físico, Android real, GTX 1050, WebGL com GPU real, codecs variados, integrações GameForge ponta a ponta, API Open Bot, validação externa e aprendizagem útil com correções reais permanecem pendentes. O processamento multimodal usa leitores específicos, não visão generativa ou transcrição geral. Campanhas 3D completas e aplicação autônoma de patches não estão entregues. Resultados de desempenho dependem do dispositivo. Não é certificação de segurança ou ausência de regressões.
