"""Test harness shared by the browser runner (Pyodide) and the server grader.

The same file runs in both places, so a test that passes on Run behaves the same on Submit.

A tests file looks like this:

    import numpy as np
    from nopelo_testing import case, check

    @case()
    def small_integers(solution):
        check.value(solution.dot([1, 2], [3, 4]), 11)

`solution` is a namespace holding everything the learner's code defined.
Sample cases and hidden cases live in separate files; the browser only ever receives
the sample file.
"""

from __future__ import annotations

import types
from typing import Any, Callable

import numpy as np

_registry: list[dict[str, Any]] = []


class CheckFailed(AssertionError):
    """A check did not hold. Carries what the tests panel shows: message, expected, actual."""

    def __init__(self, message: str, expected: str | None = None, actual: str | None = None):
        super().__init__(message)
        self.message = message
        self.expected = expected
        self.actual = actual


def _show(value: Any) -> str:
    try:
        array = np.asarray(value)
        if array.ndim == 0:
            return repr(array.item())
        return repr(array.tolist())
    except Exception:
        return repr(value)


def _shape_of(value: Any) -> tuple[int, ...] | None:
    try:
        return tuple(np.shape(value))
    except Exception:
        return None


class check:
    """Assertions that explain themselves (shape mismatch, wrong value, not finite, ...)."""

    @staticmethod
    def value(actual: Any, expected: Any, rtol: float = 1e-5, atol: float = 1e-8) -> None:
        try:
            got = np.asarray(actual, dtype=float)
        except (TypeError, ValueError):
            raise CheckFailed(
                "Result is not a number or array of numbers",
                expected=_show(expected),
                actual=_show(actual),
            ) from None
        want = np.asarray(expected, dtype=float)
        if got.shape != want.shape:
            raise CheckFailed(
                f"Shape mismatch: expected {want.shape}, got {got.shape}",
                expected=_show(expected),
                actual=_show(actual),
            )
        if not np.allclose(got, want, rtol=rtol, atol=atol):
            raise CheckFailed("Values differ", expected=_show(expected), actual=_show(actual))

    @staticmethod
    def shape(actual: Any, expected_shape: tuple[int, ...]) -> None:
        got = _shape_of(actual)
        want = tuple(expected_shape)
        if got != want:
            raise CheckFailed(
                f"Shape mismatch: expected {want}, got {got}",
                expected=repr(want),
                actual=repr(got),
            )

    @staticmethod
    def finite(actual: Any) -> None:
        try:
            ok = bool(np.all(np.isfinite(np.asarray(actual, dtype=float))))
        except (TypeError, ValueError):
            raise CheckFailed("Result is not a number or array of numbers", actual=_show(actual)) from None
        if not ok:
            raise CheckFailed(
                "Result contains inf or nan (numerical overflow or instability)",
                actual=_show(actual),
            )

    @staticmethod
    def bounded(actual: Any, low: float, high: float) -> None:
        """Exact range check, no tolerance: low <= actual <= high."""
        try:
            got = np.asarray(actual, dtype=float)
        except (TypeError, ValueError):
            raise CheckFailed("Result is not a number or array of numbers", actual=_show(actual)) from None
        if np.any(got < low) or np.any(got > high):
            raise CheckFailed(
                f"Result must stay between {low} and {high}, but it does not (rounding can push it just outside)",
                expected=f"between {low} and {high}",
                actual=_show(actual),
            )

    @staticmethod
    def raises(fn: Callable[[], Any], error: type[BaseException]) -> None:
        try:
            fn()
        except error:
            return
        except Exception as exc:
            raise CheckFailed(
                f"Expected {error.__name__}, got {type(exc).__name__}",
                expected=error.__name__,
                actual=type(exc).__name__,
            ) from None
        raise CheckFailed(
            f"Expected {error.__name__}, but no error was raised",
            expected=error.__name__,
            actual="no error",
        )


def case(name: str | None = None, check_type: str = "value") -> Callable[[Callable], Callable]:
    """Register a test case. `check_type` is one of: value, shape, stability, edge."""

    def decorator(fn: Callable) -> Callable:
        _registry.append({"name": name or fn.__name__, "check_type": check_type, "fn": fn})
        return fn

    return decorator


def _result(
    name: str,
    check_type: str,
    passed: bool,
    message: str | None = None,
    expected: str | None = None,
    actual: str | None = None,
    kind: str = "check",
) -> dict[str, Any]:
    # kind: "check" = message written by this harness (safe to show);
    #       "error" = the learner's code raised (text is learner-controlled);
    #       "load"  = the learner's code failed to load.
    return {
        "name": name,
        "passed": passed,
        "check_type": check_type,
        "kind": kind,
        "message": message,
        "expected": expected,
        "actual": actual,
    }


def run(solution_code: str, tests_source: str) -> list[dict[str, Any]]:
    """Run the learner's code against every case in `tests_source`.

    Returns one JSON-serialisable dict per case, in the order the cases are defined.
    """
    _registry.clear()

    namespace: dict[str, Any] = {"__name__": "solution"}
    try:
        exec(compile(solution_code, "<solution>", "exec"), namespace)
    except Exception as exc:
        return [
            _result(
                "load",
                "load",
                False,
                f"Your code raised {type(exc).__name__} when it loaded: {exc}",
                kind="load",
            )
        ]
    solution = types.SimpleNamespace(
        **{key: val for key, val in namespace.items() if not key.startswith("__")}
    )

    exec(compile(tests_source, "<tests>", "exec"), {"__name__": "tests"})

    results: list[dict[str, Any]] = []
    for entry in list(_registry):
        name, check_type = entry["name"], entry["check_type"]
        try:
            entry["fn"](solution)
        except CheckFailed as failure:
            results.append(
                _result(name, check_type, False, failure.message, failure.expected, failure.actual)
            )
        except AttributeError as exc:
            if isinstance(exc.obj if hasattr(exc, "obj") else None, types.SimpleNamespace):
                missing = getattr(exc, "name", None) or "a required function"
                results.append(
                    _result(name, check_type, False, f"Your code does not define `{missing}`")
                )
            else:
                results.append(_result(name, check_type, False, f"AttributeError: {exc}", kind="error"))
        except Exception as exc:
            results.append(_result(name, check_type, False, f"{type(exc).__name__}: {exc}", kind="error"))
        else:
            results.append(_result(name, check_type, True))
    return results
