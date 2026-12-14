"""Lokaler Entwicklungsserver ohne Browser-Cache, damit Änderungen sofort ankommen."""
import http.server
import sys


class OhneCache(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8173
    http.server.ThreadingHTTPServer(("", port), OhneCache).serve_forever()
