import numpy as np
from nopelo_testing import case, check


@case()
def never_returns_a_positive(solution):
    pos = [1, 3, 5, 7, 9]
    for seed in range(20):
        out = solution.sample_negatives(12, pos, 7, seed=seed)
        check.value(bool(set(out.tolist()).isdisjoint(pos)), True)


@case()
def no_duplicates_even_when_taking_everything(solution):
    out = solution.sample_negatives(10, [0, 1], 8, seed=3)
    check.value(sorted(out.tolist()), [2, 3, 4, 5, 6, 7, 8, 9])


@case()
def the_same_seed_gives_the_same_draw(solution):
    a = solution.sample_negatives(1000, [1, 2, 3], 20, seed=7)
    b = solution.sample_negatives(1000, [1, 2, 3], 20, seed=7)
    check.value(a, b)


@case()
def different_seeds_differ(solution):
    a = solution.sample_negatives(1000, [1, 2, 3], 20, seed=1)
    b = solution.sample_negatives(1000, [1, 2, 3], 20, seed=2)
    check.value(bool(not np.array_equal(a, b)), True)


@case()
def ids_stay_in_range(solution):
    out = solution.sample_negatives(50, [], 50, seed=0)
    check.value(sorted(out.tolist()), list(range(50)))


@case()
def duplicate_positives_are_fine(solution):
    out = solution.sample_negatives(6, [1, 1, 1, 2], 4, seed=0)
    check.value(sorted(out.tolist()), [0, 3, 4, 5])


@case(check_type="shape")
def returns_k_ids(solution):
    check.shape(solution.sample_negatives(100, [5], 13), (13,))


@case(check_type="edge")
def k_zero_is_empty(solution):
    check.shape(solution.sample_negatives(10, [1], 0), (0,))


@case(check_type="edge")
def too_many_requested_raises(solution):
    check.raises(lambda: solution.sample_negatives(5, [0, 1], 4), ValueError)


@case(check_type="edge")
def a_positive_out_of_range_raises(solution):
    check.raises(lambda: solution.sample_negatives(5, [9], 2), ValueError)
    check.raises(lambda: solution.sample_negatives(5, [-1], 2), ValueError)
