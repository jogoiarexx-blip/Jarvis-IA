#!/usr/bin/env python3
"""Servidor local opcional para o Jarvis e downloads autorizados."""
import http.server
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
from urllib.parse import urlparse, parse_qs

ROOT = Path(__file__).resolve().parent.parent
OUTPUT = Path.home() / 'Downloads' / 'Jarvis'
HOST = '127.0.0.1'
PORT = 8765
ORIGIN = f'http://{HOST}:{PORT}'


def video_url(value):
    if not isinstance(value, str) or len(value) > 2048:
        return None
    try:
        u = urlparse(value)
        if u.scheme != 'https' or u.username or u.password or u.port not in (None, 443):
            return None
        host = (u.hostname or '').lower()
        if host == 'youtu.be':
            video_id = u.path.strip('/')
        elif host in ('youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com'):
            video_id = (parse_qs(u.query).get('v', [''])[0] if u.path == '/watch'
                        else u.path.split('/')[2] if re.fullmatch(r'/(?:shorts|live|embed)/[\w-]+/?', u.path) else '')
        else:
            return None
        if not re.fullmatch(r'[A-Za-z0-9_-]{11}', video_id):
            return None
        return 'https://www.youtube.com/watch?v=' + video_id
    except ValueError:
        return None


def download(url, fmt):
    clean = video_url(url)
    if not clean or fmt not in ('mp3', 'mp4'):
        raise ValueError('Informe um link de vídeo do YouTube válido e escolha MP3 ou MP4.')
    if not shutil.which('yt-dlp') or not shutil.which('ffmpeg'):
        raise RuntimeError('Instale yt-dlp e FFmpeg e verifique se ambos estão no PATH. Consulte BAIXAR-VIDEOS.md.')
    OUTPUT.mkdir(parents=True, exist_ok=True)
    cmd = ['yt-dlp', '--ignore-config', '--no-playlist', '--no-progress', '--no-simulate',
           '--restrict-filenames', '--no-overwrites', '--max-filesize', '2G',
           '-o', str(OUTPUT / '%(title).120B-%(id)s.%(ext)s')]
    if fmt == 'mp3':
        cmd += ['-f', 'bestaudio/best', '-x', '--audio-format', 'mp3', '--audio-quality', '2']
    else:
        cmd += ['-f', 'bv*[ext=mp4]+ba[ext=m4a]/b[ext=mp4]/bv*+ba/b', '--merge-output-format', 'mp4', '--recode-video', 'mp4']
    cmd += ['--', clean]
    try:
        result = subprocess.run(cmd, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, timeout=1800, encoding='utf-8', errors='replace')
    except subprocess.TimeoutExpired:
        raise RuntimeError('O download demorou mais de 30 minutos e foi interrompido.')
    if result.returncode:
        raise RuntimeError('Não foi possível baixar o vídeo. Verifique o link, a disponibilidade e se o yt-dlp está atualizado. ' + result.stderr[-600:])
    return 'Concluído! Arquivo salvo em ' + str(OUTPUT)


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def valid_host(self):
        return self.headers.get('Host') == f'{HOST}:{PORT}'

    def do_GET(self):
        if not self.valid_host():
            self.send_error(403)
            return
        if self.path.startswith('/api/'):
            self.send_error(404)
            return
        super().do_GET()

    def do_POST(self):
        if not self.valid_host() or self.headers.get('Origin') != ORIGIN or self.headers.get('Content-Type') != 'application/json':
            self.send_error(403)
            return
        if self.path != '/api/download':
            self.send_error(404)
            return
        try:
            length = int(self.headers.get('Content-Length', '0'))
            if not 0 < length <= 4096:
                raise ValueError('Pedido inválido.')
            body = json.loads(self.rfile.read(length))
            if not isinstance(body, dict):
                raise ValueError('Pedido inválido.')
            message = download(body.get('url'), body.get('format'))
            status = 200
        except (ValueError, RuntimeError, OSError, json.JSONDecodeError) as e:
            status, message = 400, str(e)
        data = json.dumps({'message': message}, ensure_ascii=False).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        self.wfile.write(data)


if __name__ == '__main__':
    try:
        with http.server.ThreadingHTTPServer((HOST, PORT), Handler) as server:
            print(f'Jarvis iniciado: {ORIGIN}/ — mantenha esta janela aberta.', flush=True)
            server.serve_forever()
    except KeyboardInterrupt:
        print('\nJarvis encerrado.')
    except OSError as e:
        sys.exit('Não foi possível iniciar o servidor: ' + str(e))
