import numpy as np
from nopelo_testing import case, check


@case()
def a_full_batch_closes_at_its_last_arrival(solution):
    sizes, waits = solution.batch_wait_stats([0, 0.1, 0.2, 0.3], 2, 10)
    check.value(sizes, [2, 2])
    check.value(waits, [0.1, 0, 0.1, 0])


@case()
def a_timeout_closes_at_first_plus_wait(solution):
    sizes, waits = solution.batch_wait_stats([0, 0.5], 8, 1.0)
    check.value(sizes, [2])
    check.value(waits, [1.0, 0.5])


@case()
def an_arrival_exactly_at_the_deadline_starts_a_new_batch(solution):
    sizes, waits = solution.batch_wait_stats([0, 1.0], 8, 1.0)
    check.value(sizes, [1, 1])
    check.value(waits, [1.0, 1.0])


@case()
def late_arrivals_do_not_extend_the_deadline(solution):
    sizes, waits = solution.batch_wait_stats([0, 0.9, 1.8], 8, 1.0)
    check.value(sizes, [2, 1])
    check.value(waits, [1.0, 0.1, 1.0])


@case()
def sparse_traffic_pays_the_full_wait(solution):
    sizes, waits = solution.batch_wait_stats([0, 10, 20], 4, 0.05)
    check.value(sizes, [1, 1, 1])
    check.value(waits, [0.05, 0.05, 0.05])


@case()
def batch_size_one_never_waits(solution):
    sizes, waits = solution.batch_wait_stats([0, 0.1, 0.2], 1, 5)
    check.value(sizes, [1, 1, 1])
    check.value(waits, [0, 0, 0])


@case()
def sizes_add_up_to_the_requests(solution):
    arr = np.sort(np.random.default_rng(3).uniform(0, 50, size=200))
    sizes, waits = solution.batch_wait_stats(arr, 6, 0.8)
    check.value(int(sizes.sum()), 200)
    check.value(bool(sizes.max() <= 6), True)
    check.value(bool(waits.min() >= 0 and waits.max() <= 0.8 + 1e-9), True)


@case(check_type="shape")
def one_wait_per_request(solution):
    sizes, waits = solution.batch_wait_stats([0, 1, 2, 3, 4], 2, 3)
    check.shape(waits, (5,))


@case(check_type="edge")
def no_requests_gives_empty_arrays(solution):
    sizes, waits = solution.batch_wait_stats([], 4, 1)
    check.shape(sizes, (0,))
    check.shape(waits, (0,))


@case(check_type="edge")
def unsorted_arrivals_raise(solution):
    check.raises(lambda: solution.batch_wait_stats([2, 1], 4, 1), ValueError)


@case(check_type="edge")
def bad_limits_raise(solution):
    check.raises(lambda: solution.batch_wait_stats([0, 1], 0, 1), ValueError)
    check.raises(lambda: solution.batch_wait_stats([0, 1], 2, 0), ValueError)
