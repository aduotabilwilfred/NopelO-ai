import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    out = solution.lora_forward(np.ones((1, 4)), np.zeros((4, 4)), np.ones((4, 1)), np.ones((1, 4)), 2.0)
    check.value(out, [[8, 8, 8, 8]])
    check.value(solution.lora_param_counts(1000, 1000, 8), [1000000, 16000])
