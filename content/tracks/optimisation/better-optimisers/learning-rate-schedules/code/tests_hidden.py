import numpy as np
from nopelo_testing import case, check


@case()
def warmup_reaches_the_peak(solution):
    check.value(solution.cosine_lr(9, 100, 1.0, warmup=10), 1.0)
    check.value(solution.cosine_lr(10, 100, 1.0, warmup=10), 1.0)


@case()
def halfway_through_the_decay_after_warmup(solution):
    check.value(solution.cosine_lr(55, 100, 1.0, warmup=10), 0.5)


@case()
def a_floor_above_zero(solution):
    check.value(solution.cosine_lr(50, 100, 1.0, lr_min=0.1), 0.55)
    check.value(solution.cosine_lr(100, 100, 1.0, lr_min=0.1), 0.1)


@case()
def stays_at_the_floor_after_the_end(solution):
    check.value(solution.cosine_lr(500, 100, 1.0, lr_min=0.1), 0.1)


@case()
def never_rises_during_the_decay(solution):
    rates = [solution.cosine_lr(s, 200, 0.3, lr_min=0.01, warmup=20) for s in range(20, 400)]
    check.value(bool(np.all(np.diff(rates) <= 1e-12)), True)


@case()
def a_scaled_peak(solution):
    check.value(solution.cosine_lr(25, 100, 0.001), 0.001 * 0.5 * (1 + np.cos(np.pi * 0.25)))


@case(check_type="shape")
def returns_one_number(solution):
    check.shape(solution.cosine_lr(3, 100, 1.0), ())


@case(check_type="edge")
def warmup_longer_than_training_raises(solution):
    check.raises(lambda: solution.cosine_lr(1, 10, 1.0, warmup=10), ValueError)


@case(check_type="edge")
def negative_step_raises(solution):
    check.raises(lambda: solution.cosine_lr(-1, 100, 1.0), ValueError)
