import numpy as np
from nopelo_testing import case, check


@case()
def mixed_example(solution):
    y = [1, 1, 1, 1, 0, 0, 0, 0]; p = [1, 1, 0, 0, 1, 0, 0, 0]
    check.value(list(solution.precision_recall(y, p)), [2 / 3, 0.5])


@case()
def perfect_predictions(solution):
    check.value(list(solution.precision_recall([1, 0, 1], [1, 0, 1])), [1.0, 1.0])


@case()
def a_model_that_flags_little_has_high_precision_and_low_recall(solution):
    y = [1] * 10 + [0] * 10; p = [1] + [0] * 19
    check.value(list(solution.precision_recall(y, p)), [1.0, 0.1])


@case(check_type="edge")
def no_positive_predictions_gives_zero_precision_not_nan(solution):
    pr, rc = solution.precision_recall([1, 0, 1], [0, 0, 0])
    check.finite([pr, rc])
    check.value([pr, rc], [0.0, 0.0])


@case(check_type="edge")
def no_real_positives_gives_zero_recall(solution):
    pr, rc = solution.precision_recall([0, 0, 0], [1, 0, 0])
    check.value([pr, rc], [0.0, 0.0])


@case(check_type="edge")
def returns_plain_floats(solution):
    a, b = solution.precision_recall([1, 0], [1, 1])
    check.value([isinstance(a, float), isinstance(b, float)], [True, True])
