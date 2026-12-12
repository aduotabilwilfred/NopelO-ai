import numpy as np
from nopelo_testing import case, check


@case()
def three_steps_on_a_vector(solution):
    g = lambda p: np.array([p[0], 10 * p[1]])
    p, v = np.array([-4.0, 1.5]), np.zeros(2)
    for _ in range(3):
        v = 0.9 * v + g(p)
        p = p - 0.03 * v
    check.value(solution.momentum_descent(g, np.array([-4.0, 1.5]), 0.03, 0.9, 3), p)


@case()
def zero_steps_returns_the_start(solution):
    check.value(solution.momentum_descent(lambda x: 2 * x, 2.0, 0.1, 0.9, 0), 2.0)


@case()
def reaches_the_bottom(solution):
    check.value(solution.momentum_descent(lambda x: 2 * x, 5.0, 0.05, 0.8, 300), 0.0, atol=1e-6)


@case()
def faster_than_plain_descent_on_a_gentle_slope(solution):
    plain = abs(solution.momentum_descent(lambda x: 0.2 * x, 5.0, 0.1, 0.0, 30))
    heavy = abs(solution.momentum_descent(lambda x: 0.2 * x, 5.0, 0.1, 0.8, 30))
    check.value(heavy < plain, True)


@case()
def start_array_is_not_changed(solution):
    x0 = np.array([1.0, 2.0])
    solution.momentum_descent(lambda x: 2 * x, x0, 0.1, 0.9, 5)
    check.value(x0, [1.0, 2.0])


@case(check_type="shape")
def keeps_the_shape(solution):
    check.shape(solution.momentum_descent(lambda x: x, np.ones((2, 3)), 0.1, 0.5, 3), (2, 3))


@case(check_type="edge")
def beta_of_one_raises(solution):
    check.raises(lambda: solution.momentum_descent(lambda x: x, 1.0, 0.1, 1.0, 3), ValueError)


@case(check_type="edge")
def negative_steps_raise(solution):
    check.raises(lambda: solution.momentum_descent(lambda x: x, 1.0, 0.1, 0.5, -1), ValueError)
