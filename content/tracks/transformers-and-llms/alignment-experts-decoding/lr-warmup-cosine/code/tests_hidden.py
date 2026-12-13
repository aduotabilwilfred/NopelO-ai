import numpy as np
from nopelo_testing import case, check


@case()
def the_warmup_is_linear_and_reaches_the_peak(solution):
    check.value([solution.lr_warmup_cosine(s, 4, 20, 2.0) for s in range(4)], [0.5, 1.0, 1.5, 2.0])
    check.value(solution.lr_warmup_cosine(4, 4, 20, 2.0), 2.0)


@case()
def the_decay_is_a_cosine_not_a_line(solution):
    check.value(solution.lr_warmup_cosine(30, 0, 120, 1.0), 0.5 * (1 + np.cos(np.pi / 4)))


@case()
def the_end_of_training_is_the_floor(solution):
    check.value(solution.lr_warmup_cosine(100, 10, 100, 1.0, 0.1), 0.1)
    check.value(solution.lr_warmup_cosine(99, 10, 100, 1.0, 0.1), 0.1 + 0.45 * (1 + np.cos(np.pi * 89 / 90)))


@case()
def after_the_end_the_rate_stays_at_the_floor(solution):
    check.value(solution.lr_warmup_cosine(250, 10, 100, 1.0, 0.1), 0.1)
    check.value(solution.lr_warmup_cosine(190, 10, 100, 1.0, 0.0), 0.0)


@case()
def the_floor_shifts_the_midpoint(solution):
    check.value(solution.lr_warmup_cosine(55, 10, 100, 1.0, 0.2), 0.6)


@case()
def decay_starts_after_the_warmup_not_at_step_zero(solution):
    check.value(solution.lr_warmup_cosine(10, 10, 110, 3.0), 3.0)
    check.value(solution.lr_warmup_cosine(60, 10, 110, 3.0), 1.5)


@case()
def the_schedule_never_rises_after_the_peak(solution):
    v = [solution.lr_warmup_cosine(s, 5, 50, 1.0, 0.1) for s in range(5, 80)]
    check.value(bool(all(a >= b - 1e-12 for a, b in zip(v, v[1:]))), True)


@case()
def a_schedule_without_warmup_starts_at_the_peak(solution):
    check.value(solution.lr_warmup_cosine(0, 0, 10, 0.5), 0.5)


@case()
def the_result_is_a_python_float(solution):
    check.value(isinstance(solution.lr_warmup_cosine(3, 10, 100, 1.0), float), True)


@case(check_type="edge")
def total_not_after_warmup_raises(solution):
    check.raises(lambda: solution.lr_warmup_cosine(0, 10, 10, 1.0), ValueError)


@case(check_type="edge")
def a_floor_above_the_peak_raises(solution):
    check.raises(lambda: solution.lr_warmup_cosine(5, 2, 10, 1.0, 2.0), ValueError)
