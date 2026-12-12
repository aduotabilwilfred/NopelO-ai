import numpy as np
from nopelo_testing import case, check


@case()
def a_peak(solution):
    check.value(solution.count_downhill_directions([[-2, 0], [0, -1]]), 2)


@case()
def a_diagonal_saddle(solution):
    check.value(solution.count_downhill_directions([[2, 0], [0, -3]]), 1)


@case()
def a_valley_with_off_diagonal_terms(solution):
    check.value(solution.count_downhill_directions([[2, 1], [1, 2]]), 0)


@case()
def negative_diagonal_but_not_a_peak(solution):
    check.value(solution.count_downhill_directions([[-1, 3], [3, -1]]), 1)


@case()
def a_single_number(solution):
    check.value(solution.count_downhill_directions([[5.0]]), 0)
    check.value(solution.count_downhill_directions([[-5.0]]), 1)


@case()
def a_flat_direction_does_not_count(solution):
    check.value(solution.count_downhill_directions([[0, 0], [0, 2]]), 0)
    check.value(solution.count_downhill_directions([[-1e-12, 0], [0, 2]]), 0)


@case()
def three_dimensions(solution):
    check.value(solution.count_downhill_directions(np.diag([4.0, -1.0, -2.0])), 2)


@case(check_type="shape")
def returns_one_number(solution):
    check.shape(solution.count_downhill_directions([[1.0, 0.0], [0.0, 1.0]]), ())


@case(check_type="edge")
def a_non_symmetric_matrix_raises(solution):
    check.raises(lambda: solution.count_downhill_directions([[1.0, 2.0], [0.0, 1.0]]), ValueError)


@case(check_type="edge")
def a_non_square_matrix_raises(solution):
    check.raises(lambda: solution.count_downhill_directions([[1.0, 2.0, 3.0], [4.0, 5.0, 6.0]]), ValueError)
