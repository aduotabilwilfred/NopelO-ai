"""Content validator, run locally by authors and in CI.

For every code item (a folder containing solution.py) it checks that:
  1. the reference solution passes every sample and hidden case,
  2. every known-wrong solution in wrong/ fails at least one case,
  3. the starter code does not already pass everything.

Usage: uv run tools/validate/validate.py [path-to-content-folder ...]
Exits with status 1 if any check fails.
"""

from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "packages" / "runner" / "python"))

import nopelo_testing  # noqa: E402


def read(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def run_all(code: str, code_dir: Path) -> list[dict]:
    results = []
    for tests_file in ("tests_sample.py", "tests_hidden.py"):
        path = code_dir / tests_file
        if path.exists():
            results.extend(nopelo_testing.run(code, read(path)))
    return results


def validate_item(code_dir: Path) -> list[str]:
    problems: list[str] = []
    label = str(code_dir.relative_to(ROOT))

    if not (code_dir / "tests_sample.py").exists():
        problems.append(f"{label}: missing tests_sample.py")
    if not (code_dir / "tests_hidden.py").exists():
        problems.append(f"{label}: missing tests_hidden.py")
    if problems:
        return problems

    reference = run_all(read(code_dir / "solution.py"), code_dir)
    failed = [r for r in reference if not r["passed"]]
    if not reference:
        problems.append(f"{label}: no test cases found")
    for r in failed:
        problems.append(f"{label}: reference solution fails '{r['name']}': {r['message']}")

    wrong_dir = code_dir / "wrong"
    wrong_files = sorted(wrong_dir.glob("*.py")) if wrong_dir.exists() else []
    if not wrong_files:
        problems.append(f"{label}: needs at least one known-wrong solution in wrong/")
    caught_by: dict[str, str] = {}
    for wrong in wrong_files:
        results = run_all(read(wrong), code_dir)
        failing = [r["name"] for r in results if not r["passed"]]
        if not failing:
            problems.append(f"{label}: wrong/{wrong.name} passes every test, so the tests are too weak")
        else:
            caught_by[wrong.name] = failing[0]

    starter = code_dir / "starter.py"
    if starter.exists():
        starter_results = run_all(read(starter), code_dir)
        if starter_results and all(r["passed"] for r in starter_results):
            problems.append(f"{label}: starter code already passes every test")

    total = len(reference)
    print(f"  {label}: reference passes {total - len(failed)}/{total}; "
          f"{len(caught_by)}/{len(wrong_files)} wrong solutions rejected")
    for name, first in caught_by.items():
        print(f"      wrong/{name} caught by '{first}'")
    return problems


def validate_assessments(content: Path) -> list[str]:
    """Each mock question must name a concept that exists, and its quiz answer index must be in range."""
    try:
        import yaml
    except ImportError:
        return []
    problems: list[str] = []
    folder = content / "assessments"
    if not folder.is_dir():
        return problems
    for f in sorted(folder.glob("*.yaml")):
        spec = yaml.safe_load(f.read_text(encoding="utf-8"))
        for i, item in enumerate(spec.get("questions", []), 1):
            if not list((content / "tracks" / item["track"]).glob(f"*/{item['concept']}/concept.yaml")):
                problems.append(f"{f.name}: question {i} names {item['track']}/{item['concept']}, which does not exist")
            q = item["question"]
            size = len(q.get("options", q.get("lines", [])))
            if q["type"] != "numeric" and not 0 <= q["answer"] < size:
                problems.append(f"{f.name}: question {i} has an answer index out of range")
    return problems


def validate_study_lists(content: Path) -> list[str]:
    """Each study-list item must name a concept that exists, with no repeats."""
    try:
        import yaml
    except ImportError:
        return []
    problems: list[str] = []
    folder = content / "study-lists"
    if not folder.is_dir():
        return problems
    for f in sorted(folder.glob("*.yaml")):
        spec = yaml.safe_load(f.read_text(encoding="utf-8"))
        seen: set[tuple[str, str]] = set()
        for i, item in enumerate(spec.get("items", []), 1):
            key = (item["track"], item["concept"])
            if key in seen:
                problems.append(f"{f.name}: item {i} repeats {key[0]}/{key[1]}")
            seen.add(key)
            if not list((content / "tracks" / key[0]).glob(f"*/{key[1]}/concept.yaml")):
                problems.append(f"{f.name}: item {i} names {key[0]}/{key[1]}, which does not exist")
    return problems


def main(argv: list[str]) -> int:
    roots = [Path(a).resolve() for a in argv] or [ROOT / "content"]
    code_dirs = sorted({p.parent for root in roots for p in root.rglob("solution.py")})
    if not code_dirs:
        print("No code items found.")
        return 1

    print(f"Validating {len(code_dirs)} code item(s)")
    problems: list[str] = []
    for code_dir in code_dirs:
        problems.extend(validate_item(code_dir))

    problems.extend(validate_assessments(ROOT / "content"))
    problems.extend(validate_study_lists(ROOT / "content"))
    if problems:
        print("\nFAILED")
        for problem in problems:
            print(f"  - {problem}")
        return 1
    print("\nOK")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
