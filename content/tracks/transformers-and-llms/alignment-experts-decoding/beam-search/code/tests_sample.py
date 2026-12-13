import numpy as np
from nopelo_testing import case, check


@case()
def beam_search_beats_greedy(solution):
    logp = np.log(np.array([[0.01, 0.59, 0.40], [0.34, 0.33, 0.33], [0.90, 0.05, 0.05]]))
    check.value(solution.beam_search(logp, 0, 2, 2), [0, 2, 0])
