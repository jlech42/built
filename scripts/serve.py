"""Serve the local build with room for simultaneous module requests."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from os import environ


class LocalServer(ThreadingHTTPServer):
    # Some Python releases queue only five connections. The first page
    # opens several at once for the renderer, artwork, styles and fonts.
    request_queue_size = 128


if __name__ == '__main__':
    port = int(environ.get('PORT', '8768'))
    handler = partial(SimpleHTTPRequestHandler, directory='dist')
    with LocalServer(('127.0.0.1', port), handler) as server:
        print(f'BUILT at http://127.0.0.1:{server.server_port}/', flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
