# Runs one test from a fresh clone: bash quest-src/run-test.sh edge.py 26,27 1
# The tests load each other from /tmp, so they are copied there first. Starts the game on 8098 and the whole app on 8097.
set -e; R="$(cd "$(dirname "$0")/.." && pwd)"; cp -r "$R"/quest-src/tests/. /tmp/; mkdir -p /tmp/o /tmp/k
python3 -c "import playwright, PIL" 2>/dev/null || { pip install --break-system-packages -q playwright pillow; python3 -m playwright install chromium; }
{ curl -s -o /dev/null localhost:8098/index.html || setsid nohup python3 -m http.server 8098 -d "$R/quest" </dev/null >/dev/null 2>&1; } </dev/null >/dev/null 2>&1 &
{ curl -s -o /dev/null localhost:8097/index.html || setsid nohup python3 -m http.server 8097 -d "$R" </dev/null >/dev/null 2>&1; } </dev/null >/dev/null 2>&1 &
sleep 1; T=$1; shift; [ "$T" = drift.py ] && cd "$R/quest-src/tests" || cd /tmp; python3 "$T" "$@"
