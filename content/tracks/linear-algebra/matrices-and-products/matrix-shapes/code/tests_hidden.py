import numpy as np
from nopelo_testing import case, check


@case()
def numpy_input(solution):
    check.value(solution.matrix_shape(np.zeros((4, 2))), [4, 2])


@case()
def one_by_one(solution):
    check.value(solution.matrix_shape([[5]]), [1, 1])


@case(check_type="shape")
def returns_a_tuple_of_ints(solution):
    out = solution.matrix_shape([[1, 2], [3, 4], [5, 6]])
    check.shape(out, (2,))
    check.value(float(isinstance(out, tuple) and all(type(v) is int for v in out)), 1.0)


@case(check_type="edge")
def one_dimensional_raises(solution):
    check.raises(lambda: solution.matrix_shape([1, 2, 3]), ValueError)


@case(check_type="edge")
def ragged_rows_raise(solution):
    check.raises(lambda: solution.matrix_shape([[1, 2], [3]]), ValueError)
