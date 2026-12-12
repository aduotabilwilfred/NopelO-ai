import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    check.value(solution.bigram_probs(np.array([0, 1, 0, 1, 1]), 2), [[0.25, 0.75], [0.5, 0.5]])
