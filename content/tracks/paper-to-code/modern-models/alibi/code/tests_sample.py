import numpy as np
from nopelo_testing import case, check


@case()
def eight_heads(solution):
    check.value(solution.alibi_slopes(8), [1 / 2, 1 / 4, 1 / 8, 1 / 16, 1 / 32, 1 / 64, 1 / 128, 1 / 256])


@case()
def closer_tokens_win_when_scores_tie(solution):
    out = solution.alibi_attention(np.zeros((1, 2, 1)), np.zeros((1, 2, 1)), np.array([[[0.0], [1.0]]]))
    check.value(out, [[[0.0], [1 / (1 + np.exp(-1 / 256))]]])
