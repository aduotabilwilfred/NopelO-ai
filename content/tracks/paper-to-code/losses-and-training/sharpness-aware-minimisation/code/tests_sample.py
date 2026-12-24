import numpy as np
from nopelo_testing import case, check


@case()
def one_step_on_a_parabola(solution):
    out = solution.sam_step({"w": np.array([1.0])}, lambda p: {"w": 2 * p["w"]}, 0.1, 0.5)
    check.value(out["w"], [0.7])


@case()
def rho_zero_is_gradient_descent(solution):
    out = solution.sam_step({"w": np.array([3.0, 4.0])}, lambda p: {"w": p["w"]}, 0.1, 0.0)
    check.value(out["w"], [2.7, 3.6])
