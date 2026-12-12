import numpy as np
from nopelo_testing import case, check


@case()
def zero_steps_returns_the_start(solution):
    check.value(solution.gradient_descent(lambda x: 2 * x, 3.0, 0.1, 0), 3.0)


@case()
def many_steps_reach_the_bottom(solution):
    check.value(solution.gradient_descent(lambda x: 2 * x, 5.0, 0.1, 200), 0.0, atol=1e-6)


@case()
def shifted_bowl(solution):
    check.value(solution.gradient_descent(lambda x: 2 * (x - 3), 0.0, 0.1, 300), 3.0, atol=1e-6)


@case()
def a_two_dimensional_bowl(solution):
    g = lambda p: np.array([2 * p[0], 8 * p[1]])
    check.value(solution.gradient_descent(g, np.array([2.0, 1.0]), 0.1, 100), [0.0, 0.0], atol=1e-6)


@case()
def start_array_is_not_changed(solution):
    x0 = np.array([1.0, 2.0])
    solution.gradient_descent(lambda x: 2 * x, x0, 0.1, 5)
    check.value(x0, [1.0, 2.0])


@case(check_type="shape")
def keeps_the_shape(solution):
    check.shape(solution.gradient_descent(lambda x: x, np.ones((2, 3)), 0.1, 3), (2, 3))


@case(check_type="edge")
def negative_steps_raise(solution):
    check.raises(lambda: solution.gradient_descent(lambda x: x, 1.0, 0.1, -1), ValueError)
