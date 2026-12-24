import numpy as np
from nopelo_testing import case, check


def _fn(calls=None):
    def f(p):
        if calls is not None:
            calls.append({k: np.array(v) for k, v in p.items()})
        return {"a": 4 * p["a"] ** 3, "b": 2 * p["b"] + p["a"].sum()}
    return f


P = lambda: {"a": np.array([1.0, -0.5]), "b": np.array([[2.0, 0.0], [1.0, -1.0]])}


@case()
def the_climb_has_length_rho_over_all_arrays(solution):
    calls = []; solution.sam_step(P(), _fn(calls), 0.1, 0.3); p = P()
    check.value(len(calls), 2)
    check.value(np.sqrt(sum(((calls[1][k] - p[k]) ** 2).sum() for k in p)), 0.3)


@case()
def matches_the_equations(solution):
    p, f = P(), _fn(); g = f(p); n = np.sqrt(sum((v ** 2).sum() for v in g.values()))
    h = f({k: p[k] + 0.2 * g[k] / n for k in p}); out = solution.sam_step(P(), f, 0.05, 0.2)
    for k in p:
        check.value(out[k], p[k] - 0.05 * h[k])


@case()
def leaves_a_sharp_minimum_for_a_flat_one(solution):
    # Sharp dip at 0 inside a wide bowl centred at 2.
    f = lambda p: {"w": 0.5 * (p["w"] - 2) + 300 * p["w"] * np.exp(-200 * p["w"] ** 2)}
    p = {"w": np.array([0.01])}
    for _ in range(300):
        p = solution.sam_step(p, f, 0.05, 0.3)
    check.value(bool(p["w"][0] > 1.0), True)


@case(check_type="edge")
def a_zero_gradient_is_safe(solution):
    out = solution.sam_step({"w": np.zeros(3)}, lambda p: {"w": 2 * p["w"]}, 0.1, 0.5)
    check.value(out["w"], np.zeros(3))


@case(check_type="edge")
def the_weights_are_left_alone(solution):
    p = P(); solution.sam_step(p, _fn(), 0.1, 0.3)
    for k in p:
        check.value(p[k], P()[k])
