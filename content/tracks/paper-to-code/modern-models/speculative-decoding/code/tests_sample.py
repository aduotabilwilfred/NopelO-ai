import numpy as np
from nopelo_testing import case, check


@case()
def a_perfect_draft_is_kept_with_a_bonus(solution):
    p = np.array([[0.5, 0.5], [0.5, 0.5], [0.0, 1.0]])
    check.value(solution.verify_draft(p, p[:2], [0, 1], np.random.default_rng(0)), [0, 1, 1])


@case()
def an_impossible_token_is_replaced(solution):
    p = np.array([[0.0, 1.0], [1.0, 0.0]])
    check.value(solution.verify_draft(p, [[1.0, 0.0]], [0], np.random.default_rng(0)), [1])
