# Jarvis Build Engine — Web Desktop CP4

Primeiro piloto: Carga Pesada, revisão 2605ad08b48ddc87bf300b513d28bd8ff9d94f17.
Electron 45.7.0 (versão fixada; atualizar e testar antes de futuras distribuições).

## Compilar outro jogo no Windows x64

1. Obtenha o projeto Jarvis e uma pasta web **já compilada**, com index.html e dependências locais.
2. Revise os arquivos e o script. Instale Node.js 22+.
3. Em PowerShell, na raiz do Jarvis:

    ./scripts/build-web-desktop.ps1 -Source C:/jogo/dist -Id meu-jogo

4. Após sucesso, extraia todo o ZIP em delivery e abra meu-jogo.exe. Não separe o EXE dos arquivos de runtime.
5. F11 alterna tela cheia, Esc sai da tela cheia.

O script verifica SHA-256 do runtime com o arquivo oficial da versão, gera o pacote e roda smoke. Nenhuma assinatura digital ou instalador NSIS neste CP. O executável é um launcher com Chromium/Node, não uma recompilação nativa do jogo. Jogos com APIs online, URLs absolutas de subdiretórios Pages, service workers ou dependências externas podem precisar de adaptação. Bloqueio de rede por padrão; sem acesso Node no renderer, sem preload ou IPC. Os saves localStorage ficam em um perfil desktop separado; use backup/importação do jogo para migrar. Não execute projetos não confiáveis. O smoke não comprova FPS, compatibilidade de áudio/gamepad ou campanha completa. O pipeline do piloto usa GL por software apenas no teste.
