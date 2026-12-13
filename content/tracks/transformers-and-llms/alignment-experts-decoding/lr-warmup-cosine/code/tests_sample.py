import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_examples(solution):
    check.value(solution.lr_warmup_cosine(4, 10, 100, 1.0), 0.5)
    check.value(solution.lr_warmup_cosine(55, 10, 100, 1.0), 0.5)
