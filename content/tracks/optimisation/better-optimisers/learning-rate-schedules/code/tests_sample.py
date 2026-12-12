import numpy as np
from nopelo_testing import case, check


@case()
def start_middle_end(solution):
    check.value(solution.cosine_lr(0, 100, 1.0), 1.0)
    check.value(solution.cosine_lr(50, 100, 1.0), 0.5)
    check.value(solution.cosine_lr(100, 100, 1.0), 0.0, atol=1e-12)


@case()
def first_warmup_step(solution):
    check.value(solution.cosine_lr(0, 100, 1.0, warmup=10), 0.1)
