import numpy as np
from nopelo_testing import case, check


@case()
def bottom_right(solution):
    check.value(solution.conditional_probability([[30, 10], [20, 40]], 1, 1), 0.8)


@case()
def three_rows(solution):
    check.value(solution.conditional_probability([[1, 4], [2, 4], [3, 2]], 2, 1), 0.2)


@case()
def probabilities_work_as_well_as_counts(solution):
    check.value(solution.conditional_probability([[0.3, 0.1], [0.2, 0.4]], 0, 0), 0.6)


@case()
def column_conditionals_add_to_one(solution):
    T = [[5, 1, 0], [3, 2, 7], [2, 2, 1]]
    total = sum(solution.conditional_probability(T, i, 1) for i in range(3))
    check.value(total, 1)


@case(check_type="shape")
def returns_one_number(solution):
    check.shape(solution.conditional_probability([[1, 1], [1, 1]], 0, 0), ())


@case(check_type="edge")
def empty_column_raises(solution):
    check.raises(lambda: solution.conditional_probability([[1, 0], [2, 0]], 0, 1), ValueError)


@case(check_type="edge")
def negative_index_raises(solution):
    check.raises(lambda: solution.conditional_probability([[1, 2], [3, 4]], -1, 0), ValueError)


@case(check_type="edge")
def negative_counts_raise(solution):
    check.raises(lambda: solution.conditional_probability([[1, -2], [3, 4]], 0, 0), ValueError)
