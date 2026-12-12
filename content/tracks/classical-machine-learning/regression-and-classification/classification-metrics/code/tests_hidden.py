import numpy as np
from nopelo_testing import case, check


@case()
def a_perfect_classifier(solution):
    y = np.array([1, 0, 1, 0])
    check.value(solution.classification_metrics(y, y.copy()), [1, 1, 1, 1])


@case()
def precision_and_recall_are_not_swapped(solution):
    y = np.array([1, 0, 0, 0])
    p = np.array([1, 1, 1, 1])
    acc, pr, rc, f1 = solution.classification_metrics(y, p)
    check.value(pr, 0.25)
    check.value(rc, 1.0)


@case()
def f1_is_a_harmonic_mean(solution):
    y = np.array([1, 0, 0, 0])
    p = np.array([1, 1, 1, 1])
    check.value(solution.classification_metrics(y, p)[3], 2 * 0.25 * 1.0 / 1.25)


@case()
def accuracy_hides_a_lazy_model(solution):
    y = np.array([1] + [0] * 9)
    acc, pr, rc, f1 = solution.classification_metrics(y, np.zeros(10, dtype=int))
    check.value(acc, 0.9)
    check.value(rc, 0.0)
    check.value(f1, 0.0)


@case()
def random_labels_match_a_direct_count(solution):
    rng = np.random.default_rng(0)
    y = rng.integers(0, 2, size=50)
    p = rng.integers(0, 2, size=50)
    tp = np.sum((y == 1) & (p == 1)); fp = np.sum((y == 0) & (p == 1)); fn = np.sum((y == 1) & (p == 0))
    pr, rc = tp / (tp + fp), tp / (tp + fn)
    check.value(solution.classification_metrics(y, p), [np.mean(y == p), pr, rc, 2 * pr * rc / (pr + rc)])


@case()
def works_with_boolean_arrays(solution):
    y = np.array([True, False, True])
    p = np.array([True, True, False])
    check.value(solution.classification_metrics(y, p)[1], 0.5)


@case(check_type="shape")
def four_scalars(solution):
    check.value(len(solution.classification_metrics(np.array([0, 1]), np.array([0, 1]))), 4)


@case(check_type="edge")
def never_predicting_one_gives_zero_precision(solution):
    out = solution.classification_metrics(np.array([1, 0, 1]), np.array([0, 0, 0]))
    check.finite(np.array(out))
    check.value(out, [1 / 3, 0.0, 0.0, 0.0])


@case(check_type="edge")
def no_positives_in_the_truth_gives_zero_recall(solution):
    out = solution.classification_metrics(np.array([0, 0, 0]), np.array([1, 0, 0]))
    check.finite(np.array(out))
    check.value(out, [2 / 3, 0.0, 0.0, 0.0])


@case(check_type="edge")
def labels_outside_zero_and_one_raise(solution):
    check.raises(lambda: solution.classification_metrics(np.array([0, 2]), np.array([0, 1])), ValueError)


@case(check_type="edge")
def length_mismatch_raises(solution):
    check.raises(lambda: solution.classification_metrics(np.array([0, 1]), np.array([0])), ValueError)
