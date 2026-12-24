"""Grade a submission: run it in a limited subprocess and return a safe-to-show summary.

`grade()` is what both the Modal endpoint and local development call. It never returns
anything the learner's code could have written (stdout, exception text, expected values).
"""

from __future__ import annotations

import json
import os
import signal
import subprocess
import sys
import tempfile
from pathlib import Path
from typing import Any

HERE = Path(__file__).resolve().parent
WORKER = HERE / "worker.py"
DEFAULT_HARNESS_DIR = HERE.parent.parent / "packages" / "runner" / "python"

MAX_CODE_CHARS = 40_000


def _public_result(raw: dict[str, Any]) -> dict[str, Any]:
    """Keep only text this system wrote. Learner-controlled text could smuggle hidden tests out."""
    kind = raw.get("kind", "error")
    message = raw.get("message")
    if raw["passed"]:
        message = None
    elif kind == "load":
        message = "Your code raised an error when it loaded. Run it in the editor to see the details."
    elif kind == "error":
        error_type = (message or "").split(":", 1)[0].strip()
        error_type = error_type if error_type.isidentifier() else "An error"
        message = f"{error_type} was raised while running this test."
    # kind == "check": the message was written by the harness and never contains hidden values.
    return {
        "name": raw["name"],
        "passed": raw["passed"],
        "check_type": raw["check_type"],
        "message": message,
    }


def _status(results: list[dict[str, Any]], raw_results: list[dict[str, Any]]) -> str:
    if raw_results and raw_results[0].get("kind") == "load":
        return "runtime_error"
    if all(r["passed"] for r in results):
        return "accepted"
    if any((r.get("message") or "").startswith("MemoryError") for r in raw_results):
        return "memory_limit_exceeded"
    return "wrong_answer"


def grade(
    solution_code: str,
    tests_source: str,
    *,
    time_limit_s: float = 5.0,
    memory_mb: int = 1024,
    harness_dir: Path | str = DEFAULT_HARNESS_DIR,
) -> dict[str, Any]:
    if len(solution_code) > MAX_CODE_CHARS:
        return {"status": "rejected", "results": [], "runtime_ms": 0, "message": "Code is too long."}

    payload = json.dumps(
        {
            "solution_code": solution_code,
            "tests_source": tests_source,
            "limits": {"cpu_seconds": max(1, int(time_limit_s)), "memory_mb": memory_mb},
        }
    )
    env = {
        "NOPELO_HARNESS_DIR": str(harness_dir),
        "OPENBLAS_NUM_THREADS": "1",
        "OMP_NUM_THREADS": "1",
        "PATH": "/usr/bin:/bin",
    }
    with tempfile.TemporaryDirectory(prefix="nopelo-grade-") as workdir:
        try:
            proc = subprocess.run(
                [sys.executable, "-I", str(WORKER)],
                input=payload,
                capture_output=True,
                text=True,
                timeout=time_limit_s + 2,
                env=env,
                cwd=workdir,
                start_new_session=True,
            )
        except subprocess.TimeoutExpired:
            return {"status": "time_limit_exceeded", "results": [], "runtime_ms": int(time_limit_s * 1000)}

    return summarize(proc.stdout, proc.returncode, proc.stderr, time_limit_s)


def summarize(stdout: str, returncode: int | None, stderr: str = "", time_limit_s: float = 5.0) -> dict[str, Any]:
    """Turn the worker's raw output into the safe-to-show summary. Shared with the Modal endpoint."""
    if returncode in (-signal.SIGXCPU, -signal.SIGKILL):
        return {"status": "time_limit_exceeded", "results": [], "runtime_ms": int(time_limit_s * 1000)}

    lines = [line for line in stdout.splitlines() if line.strip()]
    try:
        data = json.loads(lines[-1])
        raw_results = data["results"]
        runtime_ms = int(data["runtime_ms"])
    except (IndexError, KeyError, ValueError, TypeError):
        # The worker died before reporting (for example out of memory while loading).
        status = "memory_limit_exceeded" if returncode and "MemoryError" in stderr else "runtime_error"
        return {"status": status, "results": [], "runtime_ms": 0}

    results = [_public_result(r) for r in raw_results]
    return {"status": _status(results, raw_results), "results": results, "runtime_ms": runtime_ms}


if __name__ == "__main__":
    # Local development entry: reads {"solution_code", "tests_source"} on stdin, prints the summary.
    request = json.load(sys.stdin)
    print(json.dumps(grade(request["solution_code"], request["tests_source"])))
