#!/bin/bash
# Doble clic en Finder: arranca la oficina y abre el navegador.
cd "$(dirname "$0")/.." || exit 1
echo "── MogaGod Agency · oficina"
echo "   carpeta: $(pwd)"
echo
exec ./office/serve.sh 8080
