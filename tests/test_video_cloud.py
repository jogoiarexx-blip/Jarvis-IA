import http.client
import importlib.util
import json
from pathlib import Path
import sys
import threading
import time
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'tools'))
import jarvis_cloud as cloud

class CloudTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cloud.TOKEN = 'x' * 32
        cloud.ALLOWED = {'https://example.com'}
        cls.server = cloud.http.server.ThreadingHTTPServer(('127.0.0.1', 0), cloud.Handler)
        cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()
        cls.thread.join()

    def request(self, origin='https://example.com', token='x' * 32, body=None):
        conn = http.client.HTTPConnection('127.0.0.1', self.server.server_port)
        headers = {'Origin': origin, 'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json'}
        conn.request('POST', '/api/download', body=json.dumps(body or {'url':'https://youtu.be/abcdefghijk','format':'mp3'}), headers=headers)
        response = conn.getresponse()
        data = response.read()
        conn.close()
        return response, data

    def test_rejects_wrong_origin_token_and_url(self):
        self.assertEqual(self.request(origin='https://evil.example')[0].status, 403)
        self.assertEqual(self.request(token='wrong')[0].status, 401)
        self.assertEqual(self.request(body={'url':'https://youtube.com.evil.test/watch?v=abcdefghijk','format':'mp3'})[0].status, 400)

    def test_returns_file_with_cors_and_cleans_temporary_files(self):
        paths = []
        def run(cmd, **kwargs):
            out = Path(cmd[cmd.index('-o')+1].replace('%(ext)s', 'mp3'))
            paths.append(out)
            out.write_bytes(b'fake mp3 bytes')
            return type('Result', (), {'returncode': 0})()
        with patch.object(cloud.subprocess, 'run', side_effect=run):
            response, data = self.request()
        self.assertEqual(response.status, 200)
        self.assertEqual(response.getheader('Access-Control-Allow-Origin'), 'https://example.com')
        self.assertEqual(response.getheader('Content-Type'), 'audio/mpeg')
        self.assertEqual(data, b'fake mp3 bytes')
        for _ in range(100):
            if not paths[0].exists(): break
            time.sleep(0.01)
        self.assertFalse(paths[0].exists())

if __name__ == '__main__': unittest.main()
