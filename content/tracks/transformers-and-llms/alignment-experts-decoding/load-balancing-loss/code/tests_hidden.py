import numpy as np
from nopelo_testing import case, check


@case()
def perfectly_balanced_routing_gives_one(solution):
    check.value(solution.load_balancing_loss(np.array([[1.0, 0.0], [0.0, 1.0]])), 1.0)
    check.value(solution.load_balancing_loss(np.full((6, 3), 1 / 3)), 1.0)


@case()
def full_collapse_gives_the_number_of_experts(solution):
    check.value(solution.load_balancing_loss(np.tile([1.0, 0.0, 0.0, 0.0], (5, 1))), 4.0)


@case()
def uniform_probabilities_send_everything_to_expert_zero_on_ties(solution):
    check.value(solution.load_balancing_loss(np.full((4, 2), 0.5)), 1.0)
    check.value(solution.load_balancing_loss(np.full((4, 4), 0.25)), 1.0)


@case()
def f_is_the_hard_share_and_p_the_soft_mean(solution):
    P = np.array([[0.5, 0.3, 0.2], [0.1, 0.8, 0.1], [0.2, 0.2, 0.6], [0.4, 0.4, 0.2]])
    f = np.array([2, 1, 1]) / 4.0
    check.value(solution.load_balancing_loss(P), 3 * np.sum(f * P.mean(axis=0)))


@case()
def the_number_of_experts_scales_the_loss(solution):
    P = np.array([[0.7, 0.3], [0.9, 0.1]])
    check.value(solution.load_balancing_loss(P), 2 * (1.0 * 0.8))


@case()
def a_more_balanced_router_has_a_lower_loss(solution):
    skew = solution.load_balancing_loss(np.array([[0.9, 0.1]] * 4))
    even = solution.load_balancing_loss(np.array([[0.9, 0.1], [0.1, 0.9], [0.9, 0.1], [0.1, 0.9]]))
    check.value(bool(even < skew), True)


@case()
def the_result_is_a_python_float(solution):
    check.value(isinstance(solution.load_balancing_loss(np.array([[0.5, 0.5]])), float), True)


@case(check_type="edge")
def rows_that_do_not_sum_to_one_raise(solution):
    check.raises(lambda: solution.load_balancing_loss(np.array([[0.9, 0.9], [0.5, 0.5]])), ValueError)


@case(check_type="edge")
def negative_probabilities_raise(solution):
    check.raises(lambda: solution.load_balancing_loss(np.array([[1.5, -0.5]])), ValueError)
