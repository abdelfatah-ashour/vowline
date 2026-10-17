"""Static dev server for Vowline.

Python's http.server, with a deeper connection backlog: the stock backlog of 5
drops connections when a browser fetches several ES modules at once.
"""

import functools
import http.server
import pathlib

HOST, PORT = "127.0.0.1", 3305
ROOT = pathlib.Path(__file__).resolve().parent.parent


class Server(http.server.ThreadingHTTPServer):
    request_queue_size = 128


handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)

with Server((HOST, PORT), handler) as httpd:
    print(f"Serving Vowline at http://{HOST}:{PORT}", flush=True)
    httpd.serve_forever()
