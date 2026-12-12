import numpy as np
from nopelo_testing import case, check


@case()
def halving_each_step(solution):
    check.value(solution.steps_to_converge(1.0, 0.5), 10)


@case()
def never_converges_when_flipping(solution):
    check.value(solution.steps_to_converge(1.0, 2.0), -1)
