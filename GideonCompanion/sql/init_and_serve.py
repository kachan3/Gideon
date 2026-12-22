"""Compatibilidad con el punto de entrada anterior; usa el servidor SQLite actual."""
from pathlib import Path
import shutil
import subprocess
import sys

if __name__ == "__main__":
    node = shutil.which("node")
    if node is None:
        raise SystemExit("Instala Node.js 24 o posterior y ejecuta start.cmd.")
    server = Path(__file__).with_name("server.mjs")
    raise SystemExit(subprocess.call([node, str(server), *sys.argv[1:]]))
