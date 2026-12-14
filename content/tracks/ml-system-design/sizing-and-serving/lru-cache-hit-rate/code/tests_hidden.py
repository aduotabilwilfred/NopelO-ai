import numpy as np
from nopelo_testing import case, check


@case()
def a_hit_refreshes_the_entry(solution):
    # with LRU, touching 1 keeps it, so 2 is evicted when 3 arrives
    check.value(solution.lru_hit_rate([1, 2, 1, 3, 1], 2), 2 / 5)


@case()
def evicts_the_oldest_not_the_newest(solution):
    check.value(solution.lru_hit_rate([1, 2, 3, 2], 2), 1 / 4)
    check.value(solution.lru_hit_rate([1, 2, 3, 1], 2), 0.0)


@case()
def repeating_one_key_is_almost_all_hits(solution):
    check.value(solution.lru_hit_rate([7] * 10, 1), 0.9)


@case()
def a_cycle_larger_than_the_cache_never_hits(solution):
    check.value(solution.lru_hit_rate([1, 2, 3, 1, 2, 3, 1, 2, 3], 2), 0.0)


@case()
def a_cycle_that_fits_hits_after_warmup(solution):
    check.value(solution.lru_hit_rate([1, 2, 3] * 4, 3), 9 / 12)


@case()
def matches_a_reference(solution):
    rng = np.random.default_rng(5)
    reqs = list(rng.zipf(1.5, size=300) % 40)
    cap = 8
    order, hits = [], 0
    for k in reqs:
        if k in order:
            hits += 1
            order.remove(k)
        order.append(k)
        if len(order) > cap:
            order.pop(0)
    check.value(solution.lru_hit_rate(reqs, cap), hits / len(reqs))


@case()
def works_with_string_keys(solution):
    check.value(solution.lru_hit_rate(["a", "b", "a", "a"], 2), 0.5)


@case(check_type="edge")
def capacity_larger_than_the_data(solution):
    check.value(solution.lru_hit_rate([1, 2, 1, 2], 100), 0.5)


@case(check_type="edge")
def a_single_slot_cache(solution):
    check.value(solution.lru_hit_rate([1, 1, 2, 2, 1], 1), 2 / 5)


@case(check_type="edge")
def zero_capacity_raises(solution):
    check.raises(lambda: solution.lru_hit_rate([1, 2], 0), ValueError)


@case(check_type="edge")
def empty_requests_raise(solution):
    check.raises(lambda: solution.lru_hit_rate([], 2), ValueError)
