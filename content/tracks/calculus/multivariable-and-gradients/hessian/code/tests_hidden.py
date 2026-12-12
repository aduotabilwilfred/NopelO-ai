import numpy as np
from nopelo_testing import case, check


@case()
def cubic_in_one_variable_and_two(solution):
    f = lambda v: v[0] ** 2 * v[1]
    check.value(solution.hessian(f, [2, 3]), [[6, 4], [4, 0]], atol=1e-5)


@case()
def result_is_symmetric(solution):
    f = lambda v: np.sin(v[0]) * v[1] ** 2 + v[0] * v[1]
    H = solution.hessian(f, [0.4, 1.3])
    check.value(H, np.asarray(H).T, atol=1e-6)


@case()
def uses_the_given_step(solution):
    # For x^4 at 1 the four-point formula with h = 0.5 gives (16 - 2 + 0) / 1 = 14.
    check.value(solution.hessian(lambda v: v[0] ** 4, [1], h=0.5), [[14]])


@case()
def bowl_curves_up_every_way(solution):
    check.value(solution.hessian(lambda v: (v ** 2).sum(), np.zeros(3)), 2 * np.eye(3), atol=1e-5)


@case()
def input_is_not_changed(solution):
    p = np.array([1.0, 2.0])
    solution.hessian(lambda v: v[0] * v[1], p)
    check.value(p, [1, 2])


@case(check_type="shape")
def square_matrix(solution):
    check.shape(solution.hessian(lambda v: v.sum(), np.ones(4)), (4, 4))


@case(check_type="edge")
def table_raises(solution):
    check.raises(lambda: solution.hessian(lambda v: 0.0, [[1.0, 2.0]]), ValueError)
