import numpy as np
from nopelo_testing import case, check


@case()
def replicas_cancel_out(solution):
    one = solution.cost_per_1k(2.5, 1, 20, 0.5)
    check.value(solution.cost_per_1k(2.5, 8, 20, 0.5), one)


@case()
def halving_utilisation_doubles_the_cost(solution):
    check.value(solution.cost_per_1k(2.5, 1, 20, 0.25), 2 * solution.cost_per_1k(2.5, 1, 20, 0.5))


@case()
def converts_seconds_to_hours(solution):
    check.value(solution.cost_per_1k(3.6, 1, 1, 1.0), 1.0)


@case()
def faster_gpus_cost_less_per_request(solution):
    check.value(solution.cost_per_1k(4.0, 2, 50, 0.8), 8 / (2 * 50 * 3600 * 0.8) * 1000)


@case()
def a_free_gpu_costs_nothing(solution):
    check.value(solution.cost_per_1k(0, 2, 10, 0.5), 0.0)


@case()
def reference_grid(solution):
    for price in (1.0, 2.5, 12.0):
        for util in (0.2, 0.5, 1.0):
            check.value(solution.cost_per_1k(price, 3, 7.5, util), price * 3 / (3 * 7.5 * 3600 * util) * 1000)


@case(check_type="edge")
def full_utilisation_is_allowed(solution):
    check.finite(solution.cost_per_1k(1, 1, 1, 1.0))


@case(check_type="edge")
def zero_utilisation_raises(solution):
    check.raises(lambda: solution.cost_per_1k(2.5, 1, 20, 0), ValueError)


@case(check_type="edge")
def over_full_utilisation_raises(solution):
    check.raises(lambda: solution.cost_per_1k(2.5, 1, 20, 1.2), ValueError)


@case(check_type="edge")
def zero_replicas_raise(solution):
    check.raises(lambda: solution.cost_per_1k(2.5, 0, 20, 0.5), ValueError)
