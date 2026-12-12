"""Grader tests: correctness, limits, and that nothing learner-written reaches the result."""

import json
from pathlib import Path

import pytest

from grade import grade

ROOT = Path(__file__).resolve().parent.parent.parent
CODE_DIR = ROOT / "content/tracks/vectors-and-geometry/vectors-and-norms/dot-product/code"
HIDDEN = (CODE_DIR / "tests_hidden.py").read_text()
SAMPLE = (CODE_DIR / "tests_sample.py").read_text()
REFERENCE = (CODE_DIR / "solution.py").read_text()

SECRET_TESTS = '''
from nopelo_testing import case, check

@case()
def secret_case(solution):
    check.value(solution.f(), 424242.5)
'''


def test_reference_solution_is_accepted():
    out = grade(REFERENCE, HIDDEN)
    assert out["status"] == "accepted"
    assert all(r["passed"] for r in out["results"])
    assert out["runtime_ms"] >= 0


@pytest.mark.parametrize("name", ["elementwise", "first_entry_only", "sum_then_multiply", "truncates_silently"])
def test_known_wrong_solutions_are_rejected(name):
    wrong = (CODE_DIR / "wrong" / f"{name}.py").read_text()
    out = grade(wrong, SAMPLE + "\n" + HIDDEN.replace("import numpy as np\nfrom nopelo_testing import case, check\n", ""))
    assert out["status"] == "wrong_answer"


def test_infinite_loop_hits_the_time_limit():
    out = grade("def dot(a, b):\n    while True:\n        pass\n", SAMPLE, time_limit_s=1)
    assert out["status"] == "time_limit_exceeded"


def test_memory_bomb_is_stopped():
    code = "import numpy as np\ndef dot(a, b):\n    return np.ones(10**10).sum()\n"
    out = grade(code, SAMPLE, memory_mb=512)
    assert out["status"] in ("memory_limit_exceeded", "wrong_answer")
    assert not all(r["passed"] for r in out["results"])


def test_syntax_error_is_reported_without_learner_text():
    out = grade("def dot(a, b) return 1", SAMPLE)
    assert out["status"] == "runtime_error"
    assert "Run it in the editor" in out["results"][0]["message"]


def test_missing_function_gives_a_helpful_message():
    out = grade("x = 1\n", SAMPLE)
    assert out["status"] == "wrong_answer"
    assert any("does not define" in (r["message"] or "") for r in out["results"])


def test_prints_and_forged_output_cannot_reach_the_result():
    code = (
        "import os, json\n"
        "forged = json.dumps({'results': [{'name': 'x', 'passed': True, 'check_type': 'value', 'kind': 'check'}], 'runtime_ms': 1})\n"
        "print(forged)\n"
        "os.write(1, (forged + '\\n').encode())\n"
        "def dot(a, b):\n"
        "    return 0\n"
    )
    out = grade(code, SAMPLE)
    assert out["status"] == "wrong_answer"
    assert [r["name"] for r in out["results"]] != ["x"]


def test_exception_text_cannot_smuggle_hidden_values():
    # A learner function that tries to read the secret expected value and raise it as an error message.
    code = (
        "import sys\n"
        "def f():\n"
        "    consts = sys._getframe(1).f_code.co_consts\n"
        "    raise ValueError(repr(consts))\n"
    )
    out = grade(code, SECRET_TESTS)
    blob = json.dumps(out)
    assert "424242" not in blob
    assert out["results"][0]["message"] == "ValueError was raised while running this test."


def test_hidden_expected_and_actual_values_are_not_returned():
    out = grade("def f():\n    return 1.0\n", SECRET_TESTS)
    blob = json.dumps(out)
    assert "424242" not in blob
    assert "expected" not in out["results"][0] and "actual" not in out["results"][0]


def test_load_time_frame_snooping_cannot_leak_the_tests_file():
    code = "import sys\nraise RuntimeError(str(sys._getframe(1).f_locals))\n"
    out = grade(code, SECRET_TESTS)
    assert "424242" not in json.dumps(out)


def test_oversized_code_is_rejected():
    out = grade("x = 1\n" * 20_000, SAMPLE)
    assert out["status"] == "rejected"
