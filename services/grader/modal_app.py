"""Modal deployment of the grader.  NOT TESTED ON MODAL YET: needs a Modal account to deploy.

    pip install modal && modal setup
    modal secret create nopelo-grader GRADER_TOKEN=<long random string>
    modal deploy services/grader/modal_app.py

Each submission runs in its own Modal Sandbox (gVisor) with outbound network blocked,
so learner code cannot call out, even if it tries. The web app calls the endpoint below
with `Authorization: Bearer <GRADER_TOKEN>`.
After `modal deploy`, Modal prints the URL (…-web.modal.run): set GRADER_URL to it, with a trailing slash.
"""

from __future__ import annotations

import hmac
import json
import os
from pathlib import Path

import modal

ROOT = Path(__file__).resolve().parent.parent.parent
REMOTE = "/app"

app = modal.App("nopelo-grader")

# One image holds numpy, the worker and the shared test harness.
sandbox_image = (
    modal.Image.debian_slim(python_version="3.12")
    .pip_install("numpy>=2")
    .add_local_file(ROOT / "services/grader/worker.py", f"{REMOTE}/worker.py")
    .add_local_file(ROOT / "packages/runner/python/nopelo_testing.py", f"{REMOTE}/nopelo_testing.py")
)
web_image = (
    modal.Image.debian_slim(python_version="3.12")
    .pip_install("fastapi[standard]")
    .add_local_file(ROOT / "services/grader/grade.py", f"{REMOTE}/grade.py")
)

SANDBOX_TIMEOUT_S = 15
LIMITS = {"cpu_seconds": 5, "memory_mb": 1024}


@app.function(image=web_image, secrets=[modal.Secret.from_name("nopelo-grader")], timeout=60)
@modal.asgi_app()
def web():
    """The grading endpoint. An ASGI app so the Authorization header is read as a header (a plain
    function argument would be read from the query string instead).
    POST <url>/  with JSON {solution_code, tests_source} and `Authorization: Bearer <GRADER_TOKEN>`."""
    import fastapi

    api = fastapi.FastAPI()

    @api.post("/")
    def grade_submission(body: dict, authorization: str | None = fastapi.Header(default=None)) -> dict:
        return _grade(body, authorization, fastapi)

    return api


def _grade(body: dict, authorization: str | None, fastapi) -> dict:
    expected = f"Bearer {os.environ['GRADER_TOKEN']}"
    if not authorization or not hmac.compare_digest(authorization, expected):
        raise fastapi.HTTPException(status_code=401)
    code, tests = body.get("solution_code"), body.get("tests_source")
    if not isinstance(code, str) or not isinstance(tests, str) or len(code) > 20_000:
        raise fastapi.HTTPException(status_code=422)

    sandbox = modal.Sandbox.create(
        "python", "-I", f"{REMOTE}/worker.py",
        app=app,
        image=sandbox_image,
        block_network=True,
        timeout=SANDBOX_TIMEOUT_S,
        cpu=1,
        memory=1536,
        env={"NOPELO_HARNESS_DIR": REMOTE, "OPENBLAS_NUM_THREADS": "1", "OMP_NUM_THREADS": "1"},
    )
    try:
        sandbox.stdin.write(json.dumps({"solution_code": code, "tests_source": tests, "limits": LIMITS}))
        sandbox.stdin.write_eof()
        sandbox.stdin.drain()
        out = sandbox.stdout.read()
        sandbox.wait()
    finally:
        sandbox.terminate()

    # Same redaction and status rules as local development.
    import sys

    sys.path.insert(0, REMOTE)
    from grade import summarize

    return summarize(out, returncode=sandbox.returncode, time_limit_s=LIMITS["cpu_seconds"])
