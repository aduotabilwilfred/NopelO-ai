import numpy as np
from nopelo_testing import case, check


@case()
def four_by_four(solution):
    check.value(solution.identity(4), np.eye(4))


@case()
def changes_nothing(solution):
    A = np.array([[2.0, -1.0, 3.0], [0.5, 4.0, 7.0], [1.0, 1.0, -2.0]])
    check.value(A @ solution.identity(3), A)


@case(check_type="shape")
def is_square(solution):
    check.shape(solution.identity(5), (5, 5))


@case(check_type="edge")
def zero_raises(solution):
    check.raises(lambda: solution.identity(0), ValueError)
