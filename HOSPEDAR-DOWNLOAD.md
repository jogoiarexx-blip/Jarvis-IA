# Download pelo navegador

O Jarvis publicado no GitHub Pages pode conversar com uma API HTTPS separada. O navegador envia o link e recebe o arquivo para salvar, sem instalar programas no computador. É preciso criar e manter essa API em uma hospedagem que execute contêiner Docker; a publicação do código no GitHub não cria nem ativa automaticamente o servidor.

## Preparar a hospedagem

1. Implante este repositório usando `Dockerfile.download`. O contêiner inclui Python, yt-dlp e FFmpeg. A hospedagem deve fornecer HTTPS, aceitar uma solicitação de até 10 minutos e ter espaço temporário suficiente.
2. Configure `JARVIS_DOWNLOAD_TOKEN` com uma chave secreta longa e aleatória de pelo menos 24 caracteres e `JARVIS_ALLOWED_ORIGINS` com a origem exata do site, por exemplo `https://jogoiarexx-blip.github.io` (sem barra final ou caminho). Separe várias origens com vírgulas. A variável `PORT` é fornecida pelo provedor; se não for fornecida, a porta padrão é 8080.
3. No Jarvis, abra a **Central de conversões**, em **Configurar servidor de download**, informe a URL HTTPS do servidor e a mesma chave, e salve. A chave fica no armazenamento local desse navegador: configure somente em dispositivos de confiança. Cada usuário autorizado precisará configurar sua própria chave.
4. No chat, envie um link e peça MP3 ou MP4. O arquivo será entregue ao navegador para download. O servidor aceita somente links individuais do YouTube e elimina os arquivos temporários após o envio.

A API requer chave e origem autorizada, limita a dois processos simultâneos (ajustável com `JARVIS_MAX_CONCURRENT`), até 500 MB por arquivo de origem, 512 MB no resultado e 10 minutos por solicitação. Configure no provedor limites de uso, disco e taxa de pedidos. Contêineres muito limitados, tempo máximo menor, restrições do YouTube ou HTTP 429 podem impedir a operação. Atualize a imagem periodicamente para atualizar o yt-dlp. Não publique a chave no repositório nem compartilhe capturas de tela com ela.

Use apenas conteúdo cujo download você esteja autorizado a realizar.
