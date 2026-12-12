import numpy as np
from nopelo_testing import case, check


@case()
def a_wrong_belief_costs_more(solution):
    check.value(solution.cross_entropy([0.5, 0.5], [0.9, 0.1]), 1.2039728043259361)


@case()
def one_hot_label_picks_one_term(solution):
    check.value(solution.cross_entropy([0, 0, 1], [0.1, 0.2, 0.7]), -np.log(0.7))


@case()
def zero_times_log_zero_is_zero(solution):
    check.value(solution.cross_entropy([1, 0], [1, 0]), 0, atol=1e-12)


@case()
def impossible_but_it_happens_is_infinite(solution):
    check.value(solution.cross_entropy([0.5, 0.5], [1.0, 0.0]) == float("inf"), True)


@case()
def never_below_the_entropy(solution):
    p = [0.2, 0.5, 0.3]
    check.value(solution.cross_entropy(p, [0.4, 0.4, 0.2]) >= solution.cross_entropy(p, p), True)


@case()
def uses_natural_logs(solution):
    check.value(solution.cross_entropy([1, 0], [0.5, 0.5]), np.log(2))


@case(check_type="shape")
def returns_one_number(solution):
    check.shape(solution.cross_entropy([0.5, 0.5], [0.5, 0.5]), ())


@case(check_type="edge")
def q_must_add_to_one(solution):
    check.raises(lambda: solution.cross_entropy([0.5, 0.5], [0.6, 0.6]), ValueError)


@case(check_type="edge")
def lengths_must_match(solution):
    check.raises(lambda: solution.cross_entropy([0.5, 0.5], [1.0]), ValueError)
