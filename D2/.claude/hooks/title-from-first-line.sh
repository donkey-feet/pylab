#!/usr/bin/env bash
# Sets the session title from a first prompt line like "D2 - feature - step".
line=$(jq -r '.prompt // ""' | head -n1 | tr -d '\r' | sed 's/[[:space:]]*$//')
if [[ ${#line} -le 80 && $line =~ ^[^[:space:]].*\ -\ .+\ -\ .+$ ]]; then
  jq -n --arg t "$line" '{hookSpecificOutput:{hookEventName:"UserPromptSubmit",sessionTitle:$t}}'
fi
