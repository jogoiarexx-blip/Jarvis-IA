#!/usr/bin/env python3
"""API de downloads para implantação atrás de um proxy HTTPS."""
import hmac
import http.server
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import threading
from jarvis_local import video_url

PORT = int(os.environ.get('PORT', '8080'))
TOKEN = os.environ.get('JARVIS_DOWNLOAD_TOKEN', '')
ALLOWED = set(filter(None, (s.strip() for s in os.environ.get('JARVIS_ALLOWED_ORIGINS', '').split(','))))
GATE = threading.BoundedSemaphore(int(os.environ.get('JARVIS_MAX_CONCURRENT', '2')))
MAX_OUTPUT = 512 * 1024 * 1024

class Handler(http.server.BaseHTTPRequestHandler):
    def headers_common(self):
        origin = self.headers.get('Origin', '')
        if origin in ALLOWED:
            self.send_header('Access-Control-Allow-Origin', origin)
            self.send_header('Vary', 'Origin')
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')

    def respond(self, status, message):
        data = json.dumps({'message': message}, ensure_ascii=False).encode()
        self.send_response(status)
        self.headers_common()
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_OPTIONS(self):
        if self.path != '/api/download' or self.headers.get('Origin') not in ALLOWED:
            self.respond(403, 'Origem não autorizada.')
            return
        self.send_response(204)
        self.headers_common()
        self.send_header('Access-Control-Allow-Methods', 'POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Authorization, Content-Type')
        self.send_header('Content-Length', '0')
        self.end_headers()

    def do_POST(self):
        if self.path != '/api/download':
            self.respond(404, 'Página não encontrada.')
            return
        if self.headers.get('Origin') not in ALLOWED:
            self.respond(403, 'Origem não autorizada.')
            return
        supplied = self.headers.get('Authorization', '')
        if not TOKEN or not hmac.compare_digest(supplied.encode('utf-8'), ('Bearer ' + TOKEN).encode('utf-8')):
            self.respond(401, 'Chave de acesso inválida.')
            return
        if self.headers.get_content_type() != 'application/json':
            self.respond(415, 'Formato de pedido inválido.')
            return
        try:
            size = int(self.headers.get('Content-Length', '0'))
            if not 0 < size <= 4096: raise ValueError()
            body = json.loads(self.rfile.read(size))
            url = video_url(body.get('url'))
            fmt = body.get('format')
            if not url or fmt not in ('mp3', 'mp4'): raise ValueError()
        except (ValueError, TypeError, AttributeError):
            self.respond(400, 'Informe um vídeo do YouTube e o formato MP3 ou MP4.')
            return
        if not GATE.acquire(blocking=False):
            self.respond(503, 'O servidor está ocupado. Tente novamente em instantes.')
            return
        try:
            with tempfile.TemporaryDirectory(prefix='jarvis-video-') as tmp:
                target = str(Path(tmp) / 'video.%(ext)s')
                cmd = ['yt-dlp', '--ignore-config', '--no-playlist', '--no-progress', '--no-simulate',
                       '--max-filesize', '500M', '-o', target]
                if fmt == 'mp3':
                    cmd += ['-f', 'bestaudio/best', '-x', '--audio-format', 'mp3', '--audio-quality', '2']
                else:
                    cmd += ['-f', 'bv*[ext=mp4]+ba[ext=m4a]/b[ext=mp4]/bv*+ba/b', '--merge-output-format', 'mp4', '--recode-video', 'mp4']
                cmd += ['--', url]
                result = subprocess.run(cmd, stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL,
                                        stderr=subprocess.DEVNULL, timeout=600)
                file = Path(tmp) / ('video.' + fmt)
                if result.returncode or not file.is_file():
                    self.respond(502, 'Não foi possível baixar este vídeo. Ele pode estar indisponível ou o YouTube pode ter bloqueado o servidor.')
                    return
                if file.stat().st_size > MAX_OUTPUT:
                    self.respond(413, 'O arquivo excede o limite de 512 MB.')
                    return
                self.send_response(200)
                self.headers_common()
                self.send_header('Content-Type', 'audio/mpeg' if fmt == 'mp3' else 'video/mp4')
                self.send_header('Content-Disposition', 'attachment; filename="jarvis-video.' + fmt + '"')
                self.send_header('Content-Length', str(file.stat().st_size))
                self.end_headers()
                with file.open('rb') as stream: shutil.copyfileobj(stream, self.wfile, length=1024*1024)
        except subprocess.TimeoutExpired:
            self.respond(504, 'O download demorou demais. Tente novamente.')
        except (BrokenPipeError, ConnectionResetError):
            pass
        finally:
            GATE.release()

if __name__ == '__main__':
    if not TOKEN or len(TOKEN) < 24 or not ALLOWED:
        raise SystemExit('Configure JARVIS_DOWNLOAD_TOKEN (24+ caracteres) e JARVIS_ALLOWED_ORIGINS.')
    http.server.ThreadingHTTPServer(('0.0.0.0', PORT), Handler).serve_forever()
