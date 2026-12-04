#!/usr/bin/env python3
"""Add a report and commit, in one step, so agents can't skip either.

  python3 .ai/finish.py build <feature> <task> <attempt> <DONE|BLOCKED> "<changed>" "<issues>"
      Writes the report to the top of .ai/work/<feature>/build.md and commits it with the code.
  python3 .ai/finish.py test|diagnose <feature> <task>
      Checks that test.md starts with this task's report and commits .ai/work/<feature>/.
  python3 .ai/finish.py plan <feature>
      Checks that plan.md exists and commits .ai/work/<feature>/.
"""
import subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CODE = ["index.html", "script.js", "styles.css"]


def fail(msg):
    print("NOT DONE: " + msg)
    sys.exit(1)


def git(*args):
    r = subprocess.run(["git", *args], cwd=ROOT, capture_output=True, text=True)
    if r.returncode:
        fail("git " + " ".join(args) + " failed:\n" + r.stdout + r.stderr)
    return r.stdout


def commit(message, paths):
    git("add", "--", *paths)
    if not git("diff", "--cached", "--name-only").strip():
        fail("nothing to commit. Did you save your changes?")
    git("commit", "-q", "-m", message)
    print("Committed: " + git("log", "--oneline", "-1").strip())


def first_line(path):
    return path.read_text().lstrip().split("\n", 1)[0] if path.exists() else ""


args = sys.argv[1:]
kind = args[0] if args else ""
if kind == "build" and len(args) == 7:
    _, feature, task, attempt, status, changed, issues = args
    if status not in ("DONE", "BLOCKED"):
        fail("status must be DONE or BLOCKED")
    work = ROOT / ".ai/work" / feature
    if not (work / "final.md").exists():
        fail(f"no .ai/work/{feature}/final.md. Check the feature name.")
    if "script.js" in git("status", "--porcelain", "--", "script.js"):
        r = subprocess.run(["node", "--check", "script.js"], cwd=ROOT, capture_output=True, text=True)
        if r.returncode:
            fail("script.js does not parse. Fix it first:\n" + r.stderr)
    build = work / "build.md"
    report = f"# Build: Task {task}, attempt {attempt}\nChanged: {changed}\nIssues: {issues}\nStatus: {status}\n"
    old = build.read_text() if build.exists() else ""
    build.write_text(report + ("\n" + old if old else ""))
    suffix = f", attempt {attempt}" if attempt != "1" else ""
    commit(f"Build {feature} task {task}{suffix}", CODE + [str(build.relative_to(ROOT))])
elif kind in ("test", "diagnose") and len(args) == 3:
    _, feature, task = args
    head = "# Test: Task" if kind == "test" else "# Diagnosis: Task"
    top = first_line(ROOT / ".ai/work" / feature / "test.md")
    if not top.startswith(f"{head} {task}"):
        fail(f'the first line of .ai/work/{feature}/test.md must be "{head} {task}...", but it is "{top}". '
             "Add your report at the top first.")
    commit(f"{kind.capitalize()} {feature} task {task}", [f".ai/work/{feature}"])
elif kind == "plan" and len(args) == 2:
    feature = args[1]
    if not (ROOT / ".ai/work" / feature / "plan.md").exists():
        fail(f"no .ai/work/{feature}/plan.md. Save the plan first.")
    commit(f"Plan {feature}", [f".ai/work/{feature}", ".ai/work/backlog.md"] if (ROOT / ".ai/work/backlog.md").exists() else [f".ai/work/{feature}"])
else:
    print(__doc__)
    sys.exit(1)
