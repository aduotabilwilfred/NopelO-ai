import numpy as np
from nopelo_testing import case, check


@case()
def matches_the_formula_on_random_data(solution):
    rng = np.random.default_rng(0)
    X = rng.normal(size=(10, 3)) * np.array([1.0, 5.0, 0.2]) + np.array([0.0, 10.0, -3.0])
    g = np.array([1.0, 2.0, 0.5]); b = np.array([0.0, -1.0, 3.0])
    out, mean, var = solution.batch_norm(X, g, b)
    check.value(out, g * (X - X.mean(0)) / np.sqrt(X.var(0) + 1e-5) + b)
    check.value(mean, X.mean(0))
    check.value(var, X.var(0))


@case()
def with_identity_scale_columns_are_standardised(solution):
    X = np.random.default_rng(1).normal(size=(50, 2)) * 4 + 7
    out, _, _ = solution.batch_norm(X, np.ones(2), np.zeros(2))
    check.value(out.mean(axis=0), [0, 0], atol=1e-8)
    check.value(out.std(axis=0), [1, 1], atol=1e-3)


@case()
def gamma_scales_and_beta_shifts(solution):
    X = np.array([[0.0], [2.0], [4.0], [6.0]])
    base, _, _ = solution.batch_norm(X, np.ones(1), np.zeros(1))
    out, _, _ = solution.batch_norm(X, np.array([3.0]), np.array([-2.0]))
    check.value(out, 3.0 * base - 2.0)


@case()
def the_statistics_are_per_column_not_per_row(solution):
    X = np.array([[1.0, 100.0], [3.0, 300.0]])
    out, mean, var = solution.batch_norm(X, np.ones(2), np.zeros(2))
    check.value(mean, [2.0, 200.0])
    check.value(out, [[-1, -1], [1, 1]], atol=1e-4)


@case()
def variance_divides_by_n(solution):
    _, _, var = solution.batch_norm(np.array([[0.0], [2.0], [4.0]]), np.ones(1), np.zeros(1))
    check.value(var, [8 / 3])


@case()
def epsilon_is_inside_the_square_root(solution):
    out, _, _ = solution.batch_norm(np.array([[0.0], [2.0]]), np.ones(1), np.zeros(1), eps=1.0)
    check.value(out, [[-1 / np.sqrt(2)], [1 / np.sqrt(2)]])


@case(check_type="edge")
def a_constant_column_gives_beta(solution):
    out, _, var = solution.batch_norm(np.full((4, 1), 5.0), np.array([2.0]), np.array([0.7]))
    check.finite(out)
    check.value(out, np.full((4, 1), 0.7))
    check.value(var, [0.0])


@case()
def the_inputs_are_not_changed(solution):
    X = np.array([[1.0, 2.0], [3.0, 4.0]]); g = np.ones(2); b = np.zeros(2)
    solution.batch_norm(X, g, b)
    check.value(X, [[1, 2], [3, 4]])
    check.value(g, [1, 1])


@case(check_type="shape")
def output_shapes(solution):
    out, mean, var = solution.batch_norm(np.ones((5, 3)), np.ones(3), np.zeros(3))
    check.shape(out, (5, 3))
    check.shape(mean, (3,))
    check.shape(var, (3,))


@case(check_type="edge")
def a_wrong_gamma_length_raises(solution):
    check.raises(lambda: solution.batch_norm(np.ones((4, 3)), np.ones(2), np.zeros(3)), ValueError)


@case(check_type="edge")
def a_vector_input_raises(solution):
    check.raises(lambda: solution.batch_norm(np.ones(4), np.ones(1), np.zeros(1)), ValueError)
