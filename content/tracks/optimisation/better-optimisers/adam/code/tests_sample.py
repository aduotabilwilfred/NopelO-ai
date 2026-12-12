import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    x, m, v = solution.adam_step(1.0, 2.0, 0.0, 0.0, 1, lr=0.1)
    check.value(np.array([x, m, v]), [0.9, 0.2, 0.004], rtol=1e-6)


@case()
def the_first_step_has_size_lr(solution):
    x, _, _ = solution.adam_step(np.zeros(2), np.array([1000.0, 0.001]), np.zeros(2), np.zeros(2), 1, lr=0.05)
    check.value(x, [-0.05, -0.05], rtol=1e-5)
