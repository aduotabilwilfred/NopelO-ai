import numpy as np
from nopelo_testing import case, check


@case()
def the_first_token_only_sees_itself(solution):
    rng = np.random.default_rng(0)
    Q, K, V = rng.normal(size=(4, 3)), rng.normal(size=(4, 3)), rng.normal(size=(4, 2))
    check.value(solution.causal_attention(Q, K, V)[0], V[0])


@case()
def two_tokens_with_equal_scores(solution):
    Q = np.zeros((2, 2))
    V = np.array([[2.0, 0.0], [0.0, 4.0]])
    check.value(solution.causal_attention(Q, Q, V), [[2.0, 0.0], [1.0, 2.0]])
