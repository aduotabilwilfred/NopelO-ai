import numpy as np
from nopelo_testing import case, check


@case()
def points_on_the_boundary_have_distance_zero(solution):
    out = solution.signed_distance(np.array([[1.0, 0.5], [0.0, 1.25]]), np.array([3.0, 4.0]), -5.0)
    check.value(out, [0.0, 0.0])


@case()
def the_two_sides_have_opposite_signs(solution):
    out = solution.signed_distance(np.array([[2.0, 0.0], [-2.0, 0.0]]), np.array([1.0, 0.0]), 0.0)
    check.value(out, [2.0, -2.0])


@case()
def scaling_w_and_b_changes_nothing(solution):
    X = np.random.default_rng(0).normal(size=(5, 3)); w = np.array([1.0, -2.0, 0.5])
    check.value(solution.signed_distance(X, 7.0 * w, 7.0 * 0.3), solution.signed_distance(X, w, 0.3))


@case()
def the_bias_shifts_the_boundary_by_b_over_the_norm(solution):
    out = solution.signed_distance(np.array([[0.0, 0.0]]), np.array([0.0, 2.0]), 6.0)
    check.value(out, [3.0])


@case()
def matches_the_projection_onto_the_unit_normal(solution):
    rng = np.random.default_rng(1)
    X = rng.normal(size=(4, 3)); w = rng.normal(size=3); b = 0.7
    n = w / np.linalg.norm(w)
    check.value(solution.signed_distance(X, w, b), X @ n + b / np.linalg.norm(w))


@case()
def the_distance_is_signed_not_absolute(solution):
    out = solution.signed_distance(np.array([[0.0, 0.0]]), np.array([1.0, 1.0]), 2.0)
    check.value(out, [2.0 / np.sqrt(2.0)])
    out = solution.signed_distance(np.array([[0.0, 0.0]]), np.array([1.0, 1.0]), -2.0)
    check.value(out, [-2.0 / np.sqrt(2.0)])


@case(check_type="shape")
def one_distance_per_point(solution):
    check.shape(solution.signed_distance(np.zeros((6, 3)), np.ones(3), 0.0), (6,))


@case(check_type="edge")
def the_zero_vector_raises(solution):
    check.raises(lambda: solution.signed_distance(np.ones((2, 2)), np.zeros(2), 1.0), ValueError)


@case(check_type="edge")
def a_wrong_width_raises(solution):
    check.raises(lambda: solution.signed_distance(np.ones((2, 3)), np.ones(2), 0.0), ValueError)
