#!/bin/bash
set -euo pipefail
umask 077
src=$(cd "$(dirname "$0")" && pwd)
repo=$(cd "$src/../.." && pwd)
export PATH=/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin
export HOME=/private/tmp/dt-week6-local
if [[ ! -e "$HOME" ]]; then mkdir -m 700 "$HOME"; fi
[[ -O "$HOME" && -d "$HOME" && ! -L "$HOME" ]]
chmod 700 "$HOME"
cd "$HOME"
stack="$HOME/dance-stage"
app="$stack/week-3-app"
[[ ! -L "$stack" && ! -e "$stack/supabase/.temp/project-ref" ]]
cp "$src"/*.mjs "$src/launch.py" .
case ${1:-start} in
 test)
  for suite in accounts workflows photos abuse; do
    env -i HOME="$HOME" PATH="$PATH" node "$suite.mjs"
  done
  ;;
 start)
  if [[ ! -d "$stack" ]]; then
    mkdir -p "$stack/supabase"
    cp "$src/config.jsonc" "$stack/supabase/"
    git -C "$repo" archive HEAD week-3-app supabase/migrations | tar -xf - -C "$stack"
    ln -s "$repo/week-3-app/node_modules" "$app/node_modules"
  fi
  cd "$stack"
  [[ -f supabase/config.jsonc && -d supabase/migrations ]]
  cli() { env -i PATH="$PATH" HOME="$HOME" SUPABASE_EXPERIMENTAL_STACK=1 supabase "$@"; }
  cli status --env --agent yes > ../status.private 2>/dev/null || {
    cli start --runtime native --preparation on-demand --eager > ../start.private
    cli status --env --agent yes > ../status.private
  }
  cd "$HOME"
  mv status.private env.local
  python3 launch.py build
  exec python3 launch.py start
  ;;
 *) echo 'Use start or test'; exit 2 ;;
esac
