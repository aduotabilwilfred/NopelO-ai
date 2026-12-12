import numpy as np
from nopelo_testing import case, check


@case()
def sign_flip_is_exactly_one(solution):
    f = lambda v: v[0] ** 2 + v[1] ** 2
    check.value(solution.gradient_error(f, lambda v: -2 * v, [1, 2]), 1, rtol=1e-4)


@case()
def half_the_gradient(solution):
    f = lambda v: v[0] ** 2 + v[1] ** 2
    check.value(solution.gradient_error(f, lambda v: v, [1, 2]), 1 / 3, rtol=1e-4)


@case()
def zero_gradient_at_the_minimum(solution):
    f = lambda v: v[0] ** 2 + v[1] ** 2
    check.value(solution.gradient_error(f, lambda v: 2 * v, [0, 0]), 0, atol=1e-6)


@case()
def a_smooth_function_with_a_correct_formula(solution):
    f = lambda v: np.sin(v[0]) * v[1]
    g = lambda v: np.array([np.cos(v[0]) * v[1], np.sin(v[0])])
    check.bounded(solution.gradient_error(f, g, [0.7, 2.0]), 0, 1e-6)


@case()
def point_is_not_changed(solution):
    p = np.array([1.0, 2.0])
    def bad(v):
        v[0] = 99.0
        return 2 * v
    solution.gradient_error(lambda v: (v ** 2).sum(), bad, p)
    check.value(p, [1, 2])


@case(check_type="shape")
def returns_one_number(solution):
    check.shape(solution.gradient_error(lambda v: v[0], lambda v: np.array([1.0]), [1.0]), ())
