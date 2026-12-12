import numpy as np
from nopelo_testing import case, check



@case()
def negative_entries(solution):
    check.value(solution.l2_norm([-3, 4]), 5)


@case()
def zero_vector(solution):
    check.value(solution.l2_norm(np.zeros(6)), 0.0)


@case()
def empty_vector(solution):
    check.value(solution.l2_norm([]), 0.0)


@case()
def many_entries(solution):
    check.value(solution.l2_norm(np.ones(100)), 10.0)


@case(check_type="stability")
def huge_entries_do_not_overflow(solution):
    check.value(solution.l2_norm([3e200, 4e200]), 5e200)


@case(check_type="stability")
def tiny_entries_do_not_underflow(solution):
    check.value(solution.l2_norm([3e-200, 4e-200]), 5e-200)


@case(check_type="shape")
def returns_a_single_number(solution):
    check.shape(solution.l2_norm(np.ones(4)), ())


@case(check_type="edge")
def matrix_input_raises(solution):
    check.raises(lambda: solution.l2_norm([[1, 2], [3, 4]]), ValueError)
