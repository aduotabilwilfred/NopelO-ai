import numpy as np
from nopelo_testing import case, check


@case()
def best_first(solution):
    check.value(solution.top_k([1, 5, 3, 4], 2), [1, 3])


@case()
def ties_go_to_the_lower_index(solution):
    check.value(solution.top_k([5, 1, 5, 3, 5], 3), [0, 2, 4])


@case()
def matches_a_sort(solution):
    s = np.random.default_rng(0).normal(size=100)
    check.value(solution.top_k(s, 10), np.argsort(-s)[:10])


@case()
def returns_indices_not_scores(solution):
    out = solution.top_k([0.5, 0.25, 0.75], 1)
    check.value(out, [2])


@case(check_type="edge")
def k_larger_than_n_returns_everything(solution):
    check.value(solution.top_k([1, 3, 2], 10), [1, 2, 0])


@case(check_type="edge")
def k_zero_is_empty(solution):
    check.shape(solution.top_k([1, 2, 3], 0), (0,))


@case(check_type="edge")
def negative_scores_work(solution):
    check.value(solution.top_k([-3, -1, -2], 2), [1, 2])


@case(check_type="edge")
def nan_raises(solution):
    check.raises(lambda: solution.top_k([1, float("nan")], 1), ValueError)


@case(check_type="edge")
def negative_k_raises(solution):
    check.raises(lambda: solution.top_k([1, 2], -1), ValueError)


@case(check_type="edge")
def a_matrix_raises(solution):
    check.raises(lambda: solution.top_k([[1, 2], [3, 4]], 1), ValueError)
