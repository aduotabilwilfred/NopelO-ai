import numpy as np
from nopelo_testing import case, check


@case()
def rounds_up(solution):
    check.value(solution.replicas_needed(100, 0.1, 4, 0.5), 5)
    check.value(solution.replicas_needed(101, 0.1, 4, 0.5), 6)


@case()
def uses_the_default_utilisation(solution):
    check.value(solution.replicas_needed(70, 1.0, 10), 10)
    check.value(solution.replicas_needed(71, 1.0, 10), 11)


@case()
def slower_latency_needs_more(solution):
    check.value(solution.replicas_needed(150, 0.2, 8, 0.75), 5)
    check.value(solution.replicas_needed(150, 0.4, 8, 0.75), 10)


@case()
def utilisation_matters(solution):
    check.value(solution.replicas_needed(100, 0.1, 5, 1.0), 2)
    check.value(solution.replicas_needed(100, 0.1, 5, 0.5), 4)


@case()
def returns_a_python_int(solution):
    check.value(isinstance(solution.replicas_needed(10, 0.1, 4), int), True)


@case(check_type="edge")
def no_traffic_still_needs_one(solution):
    check.value(solution.replicas_needed(0, 0.1, 4), 1)


@case(check_type="edge")
def tiny_traffic_needs_one(solution):
    check.value(solution.replicas_needed(1, 0.01, 8), 1)


@case(check_type="edge")
def an_exact_fit_does_not_add_a_replica(solution):
    check.value(solution.replicas_needed(30, 0.1, 2, 0.5), 3)


@case(check_type="edge")
def bad_latency_raises(solution):
    check.raises(lambda: solution.replicas_needed(10, 0, 4), ValueError)


@case(check_type="edge")
def bad_utilisation_raises(solution):
    check.raises(lambda: solution.replicas_needed(10, 0.1, 4, 1.5), ValueError)
    check.raises(lambda: solution.replicas_needed(10, 0.1, 4, 0), ValueError)
