#!/usr/bin/env python3
"""Stop hook for the Builder and Planner agents: `python3 stop.py builder|planner`.

When the agent tries to stop with uncommitted work, block once and tell it to run .ai/finish.py.
If it tries to stop again without doing so, commit the work itself so nothing is ever left uncommitted.
"""
import json, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CODE = ["index.html", "script.js", "styles.css"]
role = sys.argv[1] if len(sys.argv) > 1 else "agent"

try:
    event = json.loads(sys.stdin.read() or "{}")
except ValueError:
    event = {}
name = event.get("hook_event_name", "Stop")
active = bool(event.get("stop_hook_active"))


def git(*args):
    return subprocess.run(["git", *args], cwd=ROOT, capture_output=True, text=True).stdout


def reply(obj):
    print(json.dumps(obj))
    sys.exit(0)


changed = [l[3:] for l in git("status", "--porcelain", "--", *CODE, ".ai/work").splitlines()]
if not changed:
    reply({})

code = [f for f in changed if f.split("/")[-1] in CODE]
dirs = {p.split("/")[3] for p in changed if p.count("/") >= 3 and "/.ai/work/" in "/" + p}
finals = sorted((ROOT / ".ai/work").glob("*/final.md"), key=lambda p: p.stat().st_mtime)
feature = next(iter(dirs), finals[-1].parent.name if finals else "<feature>")

if not active:
    steps = []
    if code:
        steps.append(f'python3 .ai/finish.py build {feature} <task> <attempt> DONE "<what changed>" "<issues or none>"')
    if role == "planner" and not code:
        steps.append(f"python3 .ai/finish.py test {feature} <task>   (or: diagnose {feature} <task>, or: plan {feature})")
    reason = ("You are not finished: these files are not committed: " + ", ".join(changed)
              + ". Run this now, then reply with your report: " + " ; ".join(steps))
    if name == "SubagentStop":
        reply({"decision": "block", "reason": reason})
    reply({"hookSpecificOutput": {"hookEventName": "Stop", "decision": "block", "reason": reason}})

if code:
    build = ROOT / ".ai/work" / feature / "build.md"
    if build.parent.exists():
        old = build.read_text() if build.exists() else ""
        if not old.startswith("# Build:") or build.name not in " ".join(changed):
            note = ("# Build: report missing\nChanged: " + ", ".join(code)
                    + "\nIssues: the " + role + " stopped without its report and commit; the stop hook committed\nStatus: DONE\n")
            build.write_text(note + ("\n" + old if old else ""))
git("add", "--", *CODE, ".ai/work")
git("commit", "-q", "-m", f"Auto-commit {feature}: the {role} stopped without committing")
reply({"systemMessage": f"The {role} didn't commit, so the stop hook did: " + git("log", "--oneline", "-1").strip()})
