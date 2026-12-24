import numpy as np
from nopelo_testing import case, check


@case()
def warmup_rises_linearly_and_never_starts_at_zero(solution):
    f = solution.warmup_cosine_lr
    check.value([f(i, 50, 2.0, 5) for i in range(5)], [0.4, 0.8, 1.2, 1.6, 2.0])


@case()
def decay_starts_at_the_peak(solution):
    check.value(solution.warmup_cosine_lr(10, 100, 1.0, 10), 1.0)


@case()
def the_final_step_reaches_zero(solution):
    check.value(solution.warmup_cosine_lr(99, 100, 3.0, 10), 0.0, atol=1e-12)


@case()
def the_midpoint_is_half(solution):
    # warmup 0..9, decay over steps 10..99 (progress 0..1); step 54.5 would be exact, so test symmetry
    f = solution.warmup_cosine_lr
    check.value(f(10 + 30, 101, 1.0, 10) + f(10 + 60, 101, 1.0, 10), 1.0)


@case()
def decay_never_goes_up(solution):
    vals = [solution.warmup_cosine_lr(s, 120, 1.0, 20) for s in range(20, 120)]
    check.value(bool(np.all(np.diff(vals) <= 1e-12)), True)


@case()
def never_negative_or_above_the_peak(solution):
    vals = [solution.warmup_cosine_lr(s, 80, 0.5, 8) for s in range(80)]
    check.bounded(vals, 0.0, 0.5 + 1e-12)


@case(check_type="edge")
def no_warmup(solution):
    check.value(solution.warmup_cosine_lr(0, 10, 1.0, 0), 1.0)


@case(check_type="edge")
def a_schedule_with_a_single_decay_step(solution):
    check.value(solution.warmup_cosine_lr(9, 10, 1.0, 9), 1.0)


@case(check_type="edge")
def a_step_out_of_range_raises(solution):
    check.raises(lambda: solution.warmup_cosine_lr(100, 100, 1.0, 10), ValueError)
    check.raises(lambda: solution.warmup_cosine_lr(-1, 100, 1.0, 10), ValueError)
