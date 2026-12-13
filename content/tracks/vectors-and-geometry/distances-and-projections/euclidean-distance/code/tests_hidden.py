import numpy as np
from nopelo_testing import case, check


@case(check_type="shape")
def the_table_is_n_by_m(solution):
    check.shape(solution.pairwise_distances(np.zeros((4, 3)), np.zeros((6, 3))), (4, 6))


@case()
def rows_of_x_and_rows_of_y_are_not_mixed_up(solution):
    X = np.array([[0.0, 0.0], [10.0, 0.0]]); Y = np.array([[1.0, 0.0], [10.0, 5.0], [0.0, 2.0]])
    out = solution.pairwise_distances(X, Y)
    check.value(out, [[1.0, np.sqrt(125.0), 2.0], [9.0, 5.0, np.sqrt(104.0)]])


@case()
def a_point_is_at_distance_zero_from_itself(solution):
    X = np.random.default_rng(0).normal(size=(5, 4))
    out = solution.pairwise_distances(X, X)
    check.value(np.diag(out), np.zeros(5))
    check.value(out, out.T)


@case()
def matches_a_loop(solution):
    rng = np.random.default_rng(1)
    X = rng.normal(size=(4, 3)); Y = rng.normal(size=(5, 3))
    exp = np.array([[np.linalg.norm(x - y) for y in Y] for x in X])
    check.value(solution.pairwise_distances(X, Y), exp)


@case()
def a_single_column_is_the_absolute_difference(solution):
    check.value(solution.pairwise_distances(np.array([[1.0], [5.0]]), np.array([[2.0], [-1.0]])), [[1.0, 2.0], [3.0, 6.0]])


@case()
def it_is_distance_not_squared_distance(solution):
    check.value(solution.pairwise_distances(np.array([[0.0, 0.0]]), np.array([[2.0, 0.0]])), [[2.0]])


@case()
def the_inputs_are_not_changed(solution):
    X = np.array([[1.0, 2.0]]); Y = np.array([[3.0, 4.0]])
    solution.pairwise_distances(X, Y)
    check.value(X, [[1, 2]])
    check.value(Y, [[3, 4]])


@case(check_type="edge")
def different_dimensions_raise(solution):
    check.raises(lambda: solution.pairwise_distances(np.zeros((2, 1)), np.zeros((3, 3))), ValueError)


@case(check_type="edge")
def a_vector_raises(solution):
    check.raises(lambda: solution.pairwise_distances(np.zeros(3), np.zeros((2, 3))), ValueError)
