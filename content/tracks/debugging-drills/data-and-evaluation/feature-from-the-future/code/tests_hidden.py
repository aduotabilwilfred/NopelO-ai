import numpy as np
from nopelo_testing import case, check


def _ref(x, w):
    x = np.asarray(x, float); out = np.zeros(len(x))
    for t in range(1, len(x)):
        out[t] = x[max(0, t - w):t].mean()
    return out


@case()
def matches_a_reference(solution):
    x = np.random.default_rng(0).normal(size=40)
    check.value(solution.trailing_mean(x, 5), _ref(x, 5))


@case()
def the_future_never_changes_the_feature(solution):
    x = np.random.default_rng(1).normal(size=30); y = x.copy(); y[12:] += 1000
    check.value(solution.trailing_mean(x, 4)[:13], solution.trailing_mean(y, 4)[:13])


@case()
def the_current_value_is_not_used(solution):
    x = np.arange(10.0); y = x.copy(); y[6] = 999.0
    a = solution.trailing_mean(x, 3); b = solution.trailing_mean(y, 3)
    check.value(a[6], b[6])


@case()
def early_rows_use_what_exists(solution):
    check.value(solution.trailing_mean([2.0, 4.0, 6.0], 5), [0.0, 2.0, 3.0])


@case(check_type="edge")
def window_of_one_is_the_previous_value(solution):
    check.value(solution.trailing_mean([5.0, 7.0, 9.0], 1), [0.0, 5.0, 7.0])


@case(check_type="shape")
def same_length_as_the_input(solution):
    check.shape(solution.trailing_mean(np.ones(12), 3), (12,))
