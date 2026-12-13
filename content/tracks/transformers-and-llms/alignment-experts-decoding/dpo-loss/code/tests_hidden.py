import numpy as np
from nopelo_testing import case, check


@case()
def no_change_from_the_reference_gives_log_two(solution):
    a = np.array([-3.0, -5.0])
    check.value(solution.dpo_loss(a, a - 1, a, a - 1, 0.5), np.log(2.0))


@case()
def a_positive_margin_lowers_the_loss_and_a_negative_one_raises_it(solution):
    good = solution.dpo_loss(np.array([1.0]), np.array([-1.0]), np.zeros(1), np.zeros(1), 1.0)
    bad = solution.dpo_loss(np.array([-1.0]), np.array([1.0]), np.zeros(1), np.zeros(1), 1.0)
    check.value(good, np.log(1 + np.exp(-2.0)))
    check.value(bad, np.log(1 + np.exp(2.0)))


@case()
def beta_scales_the_margin(solution):
    out = solution.dpo_loss(np.array([2.0]), np.array([0.0]), np.zeros(1), np.zeros(1), 0.1)
    check.value(out, np.log(1 + np.exp(-0.2)))


@case()
def the_reference_is_subtracted(solution):
    out = solution.dpo_loss(np.array([-1.0]), np.array([-4.0]), np.array([-1.0]), np.array([-4.0]), 1.0)
    check.value(out, np.log(2.0))
    out = solution.dpo_loss(np.array([-1.0]), np.array([-4.0]), np.array([-2.0]), np.array([-2.0]), 1.0)
    check.value(out, np.log(1 + np.exp(-3.0)))


@case()
def the_pairs_are_averaged(solution):
    one = np.log(1 + np.exp(-2.0)); two = np.log(1 + np.exp(2.0))
    out = solution.dpo_loss(np.array([2.0, -2.0]), np.array([0.0, 0.0]), np.zeros(2), np.zeros(2), 1.0)
    check.value(out, (one + two) / 2)


@case(check_type="edge")
def huge_margins_stay_finite(solution):
    out = solution.dpo_loss(np.array([-1000.0]), np.array([1000.0]), np.zeros(1), np.zeros(1), 1.0)
    check.finite(np.array([out]))
    check.value(out, 2000.0)
    out2 = solution.dpo_loss(np.array([1000.0]), np.array([-1000.0]), np.zeros(1), np.zeros(1), 1.0)
    check.value(out2, 0.0, atol=1e-9)


@case()
def the_result_is_a_python_float(solution):
    check.value(isinstance(solution.dpo_loss(np.zeros(2), np.zeros(2), np.zeros(2), np.zeros(2), 1.0), float), True)


@case(check_type="edge")
def a_non_positive_beta_raises(solution):
    check.raises(lambda: solution.dpo_loss(np.zeros(1), np.zeros(1), np.zeros(1), np.zeros(1), 0.0), ValueError)


@case(check_type="edge")
def mismatched_lengths_raise(solution):
    check.raises(lambda: solution.dpo_loss(np.zeros(2), np.zeros(1), np.zeros(2), np.zeros(2), 1.0), ValueError)
