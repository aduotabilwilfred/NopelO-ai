import numpy as np
from nopelo_testing import case, check


@case()
def a_perfect_line(solution):
    check.value(np.array(solution.fit_line([0, 1, 2, 3, 4], [1, 3, 5, 7, 9])), [2.0, 1.0], atol=1e-3)


@case()
def zero_steps_is_the_start(solution):
    check.value(np.array(solution.fit_line([0, 1, 2], [1, 3, 5], steps=0)), [0.0, 0.0])
