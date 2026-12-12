import numpy as np
from nopelo_testing import case, check


@case()
def three_classes_have_a_larger_impurity(solution):
    check.value(solution.gini(np.array([0, 1, 2])), 2 / 3)


@case()
def an_empty_group_is_pure(solution):
    check.value(solution.gini(np.array([], dtype=int)), 0.0)


@case()
def the_threshold_is_a_midpoint(solution):
    check.value(solution.best_split(np.array([1.0, 2.0, 9.0, 10.0]), np.array([0, 0, 1, 1]))[0], 5.5)


@case()
def the_sides_are_weighted_by_size(solution):
    x = np.array([1.0, 2.0, 3.0, 4.0, 5.0, 6.0, 7.0, 8.0])
    y = np.array([0, 1, 1, 0, 0, 1, 1, 1])
    check.value(solution.best_split(x, y), [5.5, 0.3])


@case()
def ties_return_the_lowest_threshold(solution):
    t, score = solution.best_split(np.array([1.0, 2.0, 3.0, 4.0]), np.array([0, 1, 0, 1]))
    check.value(t, 1.5)
    check.value(score, 1 / 3)


@case()
def unsorted_input_is_fine(solution):
    x = np.array([4.0, 1.0, 3.0, 2.0])
    y = np.array([1, 0, 1, 0])
    check.value(solution.best_split(x, y), [2.5, 0.0])


@case()
def repeated_x_values_do_not_make_extra_thresholds(solution):
    x = np.array([1.0, 1.0, 2.0, 2.0])
    y = np.array([0, 0, 1, 1])
    check.value(solution.best_split(x, y), [1.5, 0.0])


@case()
def matches_a_brute_force_search(solution):
    rng = np.random.default_rng(0)
    x = np.round(rng.normal(size=25), 1)
    y = rng.integers(0, 3, size=25)
    def g(a):
        if len(a) == 0:
            return 0.0
        p = np.bincount(a) / len(a)
        return 1 - np.sum(p ** 2)
    vals = np.unique(x)
    best = min(((len(y[x <= t]) * g(y[x <= t]) + len(y[x > t]) * g(y[x > t])) / 25, t) for t in (vals[:-1] + vals[1:]) / 2)
    scores = [((len(y[x <= t]) * g(y[x <= t]) + len(y[x > t]) * g(y[x > t])) / 25, t) for t in (vals[:-1] + vals[1:]) / 2]
    lowest = min(s for s, _ in scores)
    t_expected = min(t for s, t in scores if s <= lowest + 1e-12)
    t, s = solution.best_split(x, y)
    check.value(t, t_expected)
    check.value(s, lowest)


@case()
def the_inputs_are_not_changed(solution):
    x = np.array([3.0, 1.0, 2.0])
    y = np.array([1, 0, 0])
    solution.best_split(x, y)
    check.value(x, [3, 1, 2])
    check.value(y, [1, 0, 0])


@case(check_type="shape")
def returns_a_threshold_and_a_score(solution):
    out = solution.best_split(np.array([1.0, 2.0, 3.0]), np.array([0, 1, 1]))
    check.value(len(out), 2)


@case(check_type="edge")
def one_distinct_value_cannot_be_split(solution):
    check.raises(lambda: solution.best_split(np.array([2.0, 2.0, 2.0]), np.array([0, 1, 0])), ValueError)


@case(check_type="edge")
def a_length_mismatch_raises(solution):
    check.raises(lambda: solution.best_split(np.array([1.0, 2.0]), np.array([0, 1, 1])), ValueError)


@case(check_type="edge")
def negative_labels_raise(solution):
    check.raises(lambda: solution.best_split(np.array([1.0, 2.0]), np.array([0, -1])), ValueError)
