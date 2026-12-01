#!/usr/bin/env bash
# 本地门禁：提交前必须全绿，任一失败即退出非 0。
# 用法：在项目根执行 scripts/check.sh（或任意目录执行本脚本，自动切到项目根）。
set -euo pipefail

cd "$(dirname "$0")/.."

echo "[1/3] npm run test"
npm run test

echo "[2/3] npx tsc -b"
npx tsc -b

echo "[3/3] npm run lint"
npm run lint

echo "✅ check.sh: 本地门禁全部通过"
