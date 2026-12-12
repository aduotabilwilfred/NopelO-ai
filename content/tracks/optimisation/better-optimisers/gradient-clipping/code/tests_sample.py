import numpy as np
from nopelo_testing import case, check


@case()
def a_long_gradient_is_shortened(solution):
    check.value(solution.clip_by_norm([3, 4], 1.0), [0.6, 0.8])


@case()
def a_short_gradient_is_left_alone(solution):
    check.value(solution.clip_by_norm([3, 4], 10.0), [3.0, 4.0])
