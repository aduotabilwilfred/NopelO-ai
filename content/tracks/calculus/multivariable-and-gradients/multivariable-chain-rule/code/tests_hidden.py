import numpy as np
from nopelo_testing import case, check


@case()
def more_inputs_than_outputs(solution):
    check.value(solution.vjp([2], [[1, 0, -1, 4]]), [2, 0, -2, 8])


@case()
def zero_gradient_stays_zero(solution):
    check.value(solution.vjp([0, 0], [[1, 2], [3, 4]]), [0, 0])


@case()
def two_layers_match_one_big_matrix(solution):
    g = np.array([1.0, -2.0])
    J2 = np.array([[1.0, 0.0, 2.0], [3.0, 1.0, -1.0]])
    J1 = np.array([[1.0, 2.0, 0.0, 1.0], [0.0, 1.0, 1.0, 0.0], [2.0, 0.0, 1.0, 3.0]])
    back = solution.vjp(solution.vjp(g, J2), J1)
    check.value(back, g @ (J2 @ J1))


@case()
def input_is_not_changed(solution):
    g = np.array([1.0, 2.0])
    J = np.array([[1.0, 2.0], [3.0, 4.0]])
    solution.vjp(g, J)
    check.value(g, [1, 2])
    check.value(J, [[1, 2], [3, 4]])


@case(check_type="shape")
def one_entry_per_input(solution):
    check.shape(solution.vjp(np.ones(2), np.ones((2, 5))), (5,))


@case(check_type="edge")
def length_mismatch_raises(solution):
    check.raises(lambda: solution.vjp([1.0, 2.0, 3.0], [[1.0, 2.0], [3.0, 4.0]]), ValueError)


@case(check_type="edge")
def two_d_gradient_raises(solution):
    check.raises(lambda: solution.vjp([[1.0, 2.0]], [[1.0, 2.0], [3.0, 4.0]]), ValueError)
