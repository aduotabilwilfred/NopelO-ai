import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    x, s = solution.rmsprop_step(1.0, 2.0, 0.0)
    check.value(np.array([x, s]), [0.9683772233983162, 0.4])


@case()
def a_zero_gradient_does_not_move(solution):
    x, s = solution.rmsprop_step(np.array([1.0, 2.0]), np.zeros(2), np.zeros(2))
    check.value(x, [1.0, 2.0])
    check.finite(x)
