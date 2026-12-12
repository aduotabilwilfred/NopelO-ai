import numpy as np
from nopelo_testing import case, check


@case()
def every_index_exactly_once(solution):
    got = np.sort(np.concatenate(solution.make_batches(37, 8, seed=1)))
    check.value(got, np.arange(37))


@case()
def the_same_seed_repeats(solution):
    a = np.concatenate(solution.make_batches(20, 6, seed=5))
    b = np.concatenate(solution.make_batches(20, 6, seed=5))
    check.value(a, b)


@case()
def a_different_seed_reorders(solution):
    a = np.concatenate(solution.make_batches(20, 6, seed=5))
    b = np.concatenate(solution.make_batches(20, 6, seed=6))
    check.value(bool((a != b).any()), True)


@case()
def an_exact_multiple_has_no_short_batch(solution):
    check.value([len(b) for b in solution.make_batches(12, 4)], [4, 4, 4])


@case()
def a_batch_larger_than_the_data(solution):
    check.value([len(b) for b in solution.make_batches(5, 100)], [5])


@case()
def one_example_per_batch(solution):
    check.value([len(b) for b in solution.make_batches(4, 1)], [1, 1, 1, 1])


@case(check_type="shape")
def the_right_number_of_batches(solution):
    check.shape(np.array([len(b) for b in solution.make_batches(1000, 32)]), (32,))


@case(check_type="edge")
def empty_data_raises(solution):
    check.raises(lambda: solution.make_batches(0, 4), ValueError)


@case(check_type="edge")
def zero_batch_size_raises(solution):
    check.raises(lambda: solution.make_batches(10, 0), ValueError)
