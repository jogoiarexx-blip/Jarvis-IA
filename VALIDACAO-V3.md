# Validação V3.0 — RC1

Escopo: CP41–50 e CP46-C–F. Roadmap implementado não equivale a validação final ou inteligência generativa.

## Gates automatizados

- Testes Node `npm test`, incluindo corpus CP41, CP44, memória isolada, raciocínio, agentes, conversação e anexos, patches e reversão, geração de protótipos, revisão de handoff CP50 e benchmark.
- Benchmark: acertos técnicos >=45/48, legado >=30/32, cache com resultados idênticos, entidades <=96, seis comandos bloqueados. Métricas temporais são observações, não metas universais.
- Smoke Chromium somente se binário disponível. CI verde sozinho não prova que o smoke foi executado.

## Gates manuais ainda necessários

- Abrir Pages na revisão atual, testar chat, histórico, recuperação, anexo e download, microfone PT-BR, mobile e desktop.
- Executar parser Acorn em Worker, validar um patch real e conferir rollback.
- GameForge: backup nativo com GF14 atual, revisar game.js candidato no Studio, rodar QA e preservar original. Não há importação automática.
- GitHub: token mínimo de repo de teste, ler arquivo/branch, importar patch, revisar candidato, confirmar commit, verificar SHA e conflito remoto. Nunca usar credenciais de produção para teste.
- Medir FPS e tempos de quadro de protótipos no dispositivo alvo; avaliar codecs e formatos reais; testar cancelamento e limites.

## Status

V3.0-rc.1, candidata. Sem LLM ou APIs de IA, sem execução de código arbitrário, sem autonomia de publicação. Serviços de voz e algumas bibliotecas dependem de rede. Feedback local não retreina automaticamente. Não atribuir notas de inteligência geral a benchmarks sintéticos.
