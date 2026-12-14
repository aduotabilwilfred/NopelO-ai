import numpy as np
from nopelo_testing import case, check


@case()
def a_perfect_ranking_scores_one(solution):
    check.value(solution.ndcg_at_k([3, 2, 1, 0], 4), 1.0)


@case()
def order_matters(solution):
    good = solution.ndcg_at_k([3, 0, 0], 3)
    bad = solution.ndcg_at_k([0, 0, 3], 3)
    check.value(good, 1.0)
    check.value(bad, 0.5)


@case()
def ideal_uses_the_whole_list(solution):
    # the relevant item is buried at rank 4, outside k = 2
    check.value(solution.ndcg_at_k([0, 0, 0, 5], 2), 0.0)
    check.value(solution.ndcg_at_k([1, 0, 0, 5], 2), 1 / (5 + 1 / np.log2(3)))


@case()
def cuts_off_at_k(solution):
    a = solution.ndcg_at_k([1, 1, 1, 9], 3)
    d = 1 / np.log2([2, 3, 4])
    check.value(a, d.sum() / (d * np.array([9, 1, 1])).sum())


@case()
def matches_a_reference(solution):
    rel = np.random.default_rng(0).integers(0, 4, size=12).astype(float)
    k = 5
    d = 1 / np.log2(np.arange(2, k + 2))
    ref = (rel[:k] * d).sum() / (np.sort(rel)[::-1][:k] * d).sum()
    check.value(solution.ndcg_at_k(rel, k), ref)


@case()
def uses_the_relevance_as_the_gain(solution):
    check.value(solution.ndcg_at_k([2, 4], 2), (2 + 4 / np.log2(3)) / (4 + 2 / np.log2(3)))


@case(check_type="edge")
def no_relevant_items_gives_zero(solution):
    check.value(solution.ndcg_at_k([0, 0, 0], 3), 0.0)


@case(check_type="edge")
def k_larger_than_the_list(solution):
    check.value(solution.ndcg_at_k([1, 2], 10), solution.ndcg_at_k([1, 2], 2))


@case(check_type="edge")
def never_above_one(solution):
    check.bounded(solution.ndcg_at_k([0, 1, 2, 3, 0, 4], 4), 0.0, 1.0 + 1e-12)


@case(check_type="edge")
def negative_relevance_raises(solution):
    check.raises(lambda: solution.ndcg_at_k([1, -1], 2), ValueError)


@case(check_type="edge")
def k_zero_raises(solution):
    check.raises(lambda: solution.ndcg_at_k([1, 2], 0), ValueError)
