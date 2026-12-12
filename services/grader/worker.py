"""Runs ONE submission inside an already-isolated process. Not imported by anything else.

Protocol: JSON on stdin {"solution_code", "tests_source", "limits": {...}};
one JSON line on the original stdout. Everything the learner's code prints is thrown away.
"""

from __future__ import annotations

import json
import os
import resource
import sys
import time


def main() -> None:
    payload = json.load(sys.stdin)
    limits = payload.get("limits", {})

    # Keep a private copy of the real stdout for the result, then point fd 1 and 2 at /dev/null
    # so nothing the learner prints (even through os.write) can reach the caller.
    result_out = os.fdopen(os.dup(1), "w")
    devnull_fd = os.open(os.devnull, os.O_WRONLY)
    os.dup2(devnull_fd, 1)
    os.dup2(devnull_fd, 2)
    sys.stdout = sys.stderr = open(os.devnull, "w")

    harness_dir = os.environ["NOPELO_HARNESS_DIR"]
    sys.path.insert(0, harness_dir)
    import nopelo_testing  # noqa: E402  (imports numpy before limits, which is the biggest allocation)

    cpu = int(limits.get("cpu_seconds", 5))
    mem = int(limits.get("memory_mb", 1024)) * 1024 * 1024
    resource.setrlimit(resource.RLIMIT_CPU, (cpu, cpu + 1))
    resource.setrlimit(resource.RLIMIT_AS, (mem, mem))
    resource.setrlimit(resource.RLIMIT_FSIZE, (1_000_000, 1_000_000))
    resource.setrlimit(resource.RLIMIT_CORE, (0, 0))

    start = time.perf_counter()
    results = nopelo_testing.run(payload["solution_code"], payload["tests_source"])
    runtime_ms = round((time.perf_counter() - start) * 1000)

    result_out.write(json.dumps({"results": results, "runtime_ms": runtime_ms}) + "\n")
    result_out.flush()


if __name__ == "__main__":
    main()
