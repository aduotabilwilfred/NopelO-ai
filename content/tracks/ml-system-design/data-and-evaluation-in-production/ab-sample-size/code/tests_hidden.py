import numpy as np
from nopelo_testing import case, check


@case()
def another_baseline(solution):
    check.value(solution.sample_size_per_arm(0.05, 0.01), 8146)


@case()
def halving_the_lift_quadruples_the_size_roughly(solution):
    a = solution.sample_size_per_arm(0.20, 0.04)
    b = solution.sample_size_per_arm(0.20, 0.02)
    check.value(bool(3.5 < b / a < 4.6), True)


@case()
def rounds_up(solution):
    # exact value is 3833.76 -> 3834, not 3833
    check.value(solution.sample_size_per_arm(0.10, 0.02) - 3833, 1)


@case()
def a_drop_needs_the_same_order_of_users(solution):
    up = solution.sample_size_per_arm(0.10, 0.02)
    down = solution.sample_size_per_arm(0.10, -0.02)
    check.value(bool(down > 0), True)
    check.value(bool(down < up), True)


@case()
def uses_the_given_z_values(solution):
    n = solution.sample_size_per_arm(0.10, 0.02, 2.576, 1.282)
    want = int(np.ceil((2.576 + 1.282) ** 2 * (0.09 + 0.12 * 0.88) / 0.02 ** 2 - 1e-9))
    check.value(n, want)


@case()
def returns_a_python_int(solution):
    check.value(isinstance(solution.sample_size_per_arm(0.3, 0.05), int), True)


@case()
def a_bigger_lift_needs_fewer_users(solution):
    check.value(bool(solution.sample_size_per_arm(0.1, 0.05) < solution.sample_size_per_arm(0.1, 0.02)), True)


@case(check_type="edge")
def zero_lift_raises(solution):
    check.raises(lambda: solution.sample_size_per_arm(0.1, 0.0), ValueError)


@case(check_type="edge")
def rate_above_one_raises(solution):
    check.raises(lambda: solution.sample_size_per_arm(0.95, 0.1), ValueError)


@case(check_type="edge")
def bad_baseline_raises(solution):
    check.raises(lambda: solution.sample_size_per_arm(0.0, 0.1), ValueError)
    check.raises(lambda: solution.sample_size_per_arm(1.0, -0.1), ValueError)
