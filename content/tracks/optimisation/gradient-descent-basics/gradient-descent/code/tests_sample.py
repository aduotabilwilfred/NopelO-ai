import numpy as np
from nopelo_testing import case, check


@case()
def two_steps_on_a_bowl(solution):
    check.value(solution.gradient_descent(lambda x: 2 * x, 3.0, 0.1, 2), 1.92)


@case()
def a_vector_start(solution):
    check.value(solution.gradient_descent(lambda x: 2 * x, np.array([4.0, -2.0]), 0.25, 1), [2.0, -1.0])
