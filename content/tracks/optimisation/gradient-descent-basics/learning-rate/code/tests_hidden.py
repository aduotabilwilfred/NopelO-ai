import numpy as np
from nopelo_testing import case, check


@case()
def the_perfect_rate(solution):
    check.value(solution.steps_to_converge(1.0, 1.0), 1)
    check.value(solution.steps_to_converge(2.0, 0.5), 1)


@case()
def zig_zag_still_converges(solution):
    check.value(solution.steps_to_converge(1.0, 1.5), 10)


@case()
def too_large_diverges(solution):
    check.value(solution.steps_to_converge(1.0, 2.5), -1)


@case()
def a_small_rate_is_slow(solution):
    check.value(solution.steps_to_converge(1.0, 0.01), 688)


@case()
def respects_the_step_limit(solution):
    check.value(solution.steps_to_converge(1.0, 0.01, max_steps=100), -1)


@case()
def already_at_the_bottom(solution):
    check.value(solution.steps_to_converge(3.0, 0.1, x0=0.0), 0)
    check.value(solution.steps_to_converge(3.0, 0.1, x0=0.0005), 0)


@case()
def a_looser_tolerance_needs_fewer_steps(solution):
    check.value(solution.steps_to_converge(1.0, 0.5, tol=0.1), 4)


@case(check_type="edge")
def nonpositive_rate_raises(solution):
    check.raises(lambda: solution.steps_to_converge(1.0, 0.0), ValueError)


@case(check_type="edge")
def nonpositive_curvature_raises(solution):
    check.raises(lambda: solution.steps_to_converge(-1.0, 0.1), ValueError)
