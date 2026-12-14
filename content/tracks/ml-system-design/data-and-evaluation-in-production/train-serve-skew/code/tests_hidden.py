import numpy as np
from nopelo_testing import case, check


@case()
def matches_a_reference(solution):
    rng = np.random.default_rng(0)
    T = rng.normal(5, 2, size=(200, 4))
    S = rng.normal(6, 3, size=(80, 4))
    ref = np.abs(S.mean(0) - T.mean(0)) / T.std(0)
    check.value(solution.feature_skew(T, S), ref)


@case()
def divides_by_the_training_std(solution):
    T = np.array([[0.0], [10.0]])
    S = np.array([[100.0], [100.0]])
    check.value(solution.feature_skew(T, S), [95 / 5])


@case()
def the_gap_is_absolute(solution):
    T = np.array([[1.0], [3.0]])
    check.value(solution.feature_skew(T, [[-1.0], [-3.0]]), [4.0])
    check.value(solution.feature_skew(T, [[4.0], [6.0]]), [3.0])


@case()
def population_std_not_sample(solution):
    T = np.array([[2.0], [4.0], [6.0]])
    check.value(solution.feature_skew(T, [[10.0]]), [6 / np.sqrt(8 / 3)])


@case()
def identical_data_has_no_skew(solution):
    T = np.random.default_rng(1).normal(size=(30, 3))
    check.value(solution.feature_skew(T, T), [0, 0, 0])


@case(check_type="shape")
def one_value_per_feature(solution):
    check.shape(solution.feature_skew(np.random.default_rng(2).normal(size=(10, 5)), np.ones((4, 5))), (5,))


@case(check_type="edge")
def a_changed_constant_is_infinite(solution):
    out = solution.feature_skew([[1.0, 5.0], [3.0, 5.0]], [[2.0, 6.0]])
    check.value(out[0], 0.0)
    check.value(bool(np.isinf(out[1])), True)


@case(check_type="edge")
def an_unchanged_constant_is_zero(solution):
    check.value(solution.feature_skew([[7.0], [7.0]], [[7.0]]), [0.0])


@case(check_type="edge")
def column_mismatch_raises(solution):
    check.raises(lambda: solution.feature_skew(np.ones((3, 2)), np.ones((3, 3))), ValueError)


@case(check_type="edge")
def empty_serving_data_raises(solution):
    check.raises(lambda: solution.feature_skew(np.ones((3, 2)), np.ones((0, 2))), ValueError)
