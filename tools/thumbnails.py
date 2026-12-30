"""Generate missing thumbnail files using the gallery renderer on localhost."""
import argparse
import base64
import json
import os
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
os.chdir(ROOT)
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("ids", nargs="*", help="Regenerate only these asset IDs")
args = parser.parse_args()
assets = json.loads(Path("catalog.json").read_text())["assets"]
unknown = set(args.ids) - {a["id"] for a in assets}
if unknown:
    raise SystemExit(f"Unknown assets: {sorted(unknown)}")
Path("thumb").mkdir(exist_ok=True)
with ThreadingHTTPServer(("127.0.0.1", 0), SimpleHTTPRequestHandler) as server, sync_playwright() as pw:
    threading.Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"))
    page = browser.new_page()
    page.goto(f"http://127.0.0.1:{server.server_port}/tools/preview.html")
    for asset in assets:
        path = Path("thumb") / (asset["id"] + ".webp")
        if (args.ids and asset["id"] not in args.ids) or (not args.ids and path.exists()):
            continue
        result = page.evaluate("""async a => {
          a.path = "/" + a.path;
          if (a.format === 'glb') {
            const viewer = await import('/viewer.js');
            return viewer.show(null, a, true);
          }
          const img = new Image();
          img.src = a.path;
          await img.decode();
          const canvas = document.createElementNS('http://www.w3.org/1999/xhtml','canvas');
          canvas.width = 600;
          canvas.height = 600 * img.height / img.width;
          canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
          return canvas.toDataURL('image/webp',0.89);
        }""", asset)
        if not result.startswith("data:image/webp;base64,"):
            raise ValueError("Unexpected image format")
        path.write_bytes(base64.b64decode(result.split(",")[1]))
        print(path)
    browser.close()
    server.shutdown()
