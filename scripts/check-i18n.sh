#!/usr/bin/env bash
# Verifica que los archivos generados de i18n estén al día.
# Lo usan el CI (job Typecheck) y el hook pre-push.
set -euo pipefail

yarn affine @affine/i18n build >/dev/null
git checkout -- packages/frontend/i18n/src/i18n-completenesses.json

pendientes=$(git status --porcelain -- packages/frontend/i18n)
if [ -n "$pendientes" ]; then
  echo "Los archivos generados de i18n no están al día."
  echo "Corré 'yarn affine @affine/i18n build' y commiteá los cambios:"
  echo "$pendientes"
  exit 1
fi
