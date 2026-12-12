import numpy as np
from nopelo_testing import case, check


@case()
def one_step_by_hand(solution):
    W = solution.train_bigram(np.array([0, 1]), 2, steps=1, lr=1.0)
    check.value(W, [[-0.5, 0.5], [0.0, 0.0]])


@case()
def it_learns_an_alternating_text(solution):
    W = solution.train_bigram(np.array([0, 1, 0, 1, 0, 1]), 2, steps=100)
    check.value(W.argmax(axis=1), [1, 0])
