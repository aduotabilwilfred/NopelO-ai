import numpy as np
from nopelo_testing import case, check


@case()
def three_outputs_from_two_inputs(solution):
    f = lambda v: np.array([v[0], v[1], v[0] * v[1]])
    check.value(solution.jacobian(f, [2, 5]), [[1, 0], [0, 1], [5, 2]])


@case()
def uses_the_given_step(solution):
    # Central differences are exact for these quadratics. A one-sided step would be off by h.
    f = lambda v: np.array([v[0] ** 2, v[0] * v[1]])
    check.value(solution.jacobian(f, [1, 2], h=0.1), [[2, 0], [2, 1]])


@case()
def one_output_is_the_gradient_as_a_row(solution):
    check.value(solution.jacobian(lambda v: np.array([v[0] ** 2 + v[1] ** 2]), [1, 2]), [[2, 4]])


@case()
def sine_and_cosine(solution):
    f = lambda v: np.array([np.sin(v[0]), np.cos(v[0])])
    check.value(solution.jacobian(f, [0.5]), [[np.cos(0.5)], [-np.sin(0.5)]], rtol=1e-4)


@case()
def input_is_not_changed(solution):
    p = np.array([1.0, 2.0])
    solution.jacobian(lambda v: np.array([v[0] * v[1], v[0]]), p)
    check.value(p, [1, 2])


@case(check_type="shape")
def outputs_by_inputs(solution):
    check.shape(solution.jacobian(lambda v: np.zeros(3), np.ones(4)), (3, 4))


@case(check_type="edge")
def table_raises(solution):
    check.raises(lambda: solution.jacobian(lambda v: np.zeros(1), [[1.0, 2.0]]), ValueError)
