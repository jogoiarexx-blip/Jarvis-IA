# Baixar vídeos no Jarvis

Para usar pelo site no navegador sem instalar programas no computador, consulte [HOSPEDAR-DOWNLOAD.md](HOSPEDAR-DOWNLOAD.md) e configure um serviço online. As instruções abaixo são para o modo local.

No chat, envie por exemplo `Jarvis, baixe em MP3 https://www.youtube.com/watch?v=VIDEO` ou peça MP4. Também pode enviar primeiro o link e depois escolher MP3 ou MP4. A central de conversões oferece a mesma função. Use vídeos seus ou cujo download seja autorizado. O resultado fica na pasta `Downloads/Jarvis` do computador que executa o servidor. Cada pedido baixa um único vídeo, mesmo se o link contiver uma playlist.

## Preparação no Windows

1. Instale Python 3 pelo site oficial, marcando a opção para adicioná-lo ao PATH.
2. Instale o FFmpeg e confirme que `ffmpeg -version` funciona no Prompt de Comando.
3. Instale o yt-dlp com `python -m pip install -U yt-dlp` e confirme que `yt-dlp --version` funciona no Prompt. Se o comando não for encontrado, adicione a pasta Scripts do Python ao PATH.
4. Abra o Prompt na pasta do Jarvis e execute `python tools/jarvis_local.py`.
5. Abra **http://127.0.0.1:8765** no mesmo computador e mantenha o Prompt aberto durante o download.

No Linux/macOS, instale Python 3, FFmpeg e yt-dlp e execute `python3 tools/jarvis_local.py`. Para fechar, pressione Ctrl+C na janela do servidor.

O GitHub Pages não executa programas no servidor: esta ferramenta requer um serviço local ou online. Vídeos privados, indisponíveis, bloqueados ou mudanças no YouTube podem impedir downloads; atualizar o yt-dlp pode resolver. O tempo depende da conexão e do arquivo. O limite de download configurado é de 2 GB por arquivo de origem. O serviço aceita pedidos apenas da própria página local e não oferece acesso remoto.
