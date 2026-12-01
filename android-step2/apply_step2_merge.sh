#!/usr/bin/env bash
set -euo pipefail

if [ $# -lt 1 ]; then
  echo "Usage: ./apply_step2_merge.sh /path/to/NayaGramAndroid"
  exit 1
fi

TARGET="$1"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

if [ ! -d "$TARGET/TMessagesProj" ]; then
  echo "Error: $TARGET does not contain TMessagesProj/"
  exit 1
fi

cp -R "$SCRIPT_DIR/TMessagesProj/"* "$TARGET/TMessagesProj/"
echo "Applied all 5 verified Step 2 files to $TARGET"
git -C "$TARGET" status --short
