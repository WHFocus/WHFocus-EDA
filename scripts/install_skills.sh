#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TARGETS=(
  "$HOME/.agents/skills/whfocus-eda"
  "$HOME/.claude/skills/whfocus-eda"
  "$HOME/.codex/skills/whfocus-eda"
)

for target in "${TARGETS[@]}"; do
  mkdir -p "$target"
  cp "$SCRIPT_DIR/SKILL.md" "$target/SKILL.md"
  cp "$SCRIPT_DIR/使用说明.md" "$target/使用说明.md"
  rm -rf "$target/agents" "$target/references" "$target/scripts"
  cp -R "$SCRIPT_DIR/agents" "$target/agents"
  cp -R "$SCRIPT_DIR/references" "$target/references"
  cp -R "$SCRIPT_DIR/scripts" "$target/scripts"
  echo "Installed WHFocus EDA -> $target"
done
