import numpy as np
from nopelo_testing import case, check


@case()
def matches_the_formula(solution):
    rng = np.random.default_rng(1)
    Q, K, V = rng.normal(size=(5, 4)), rng.normal(size=(5, 4)), rng.normal(size=(5, 3))
    S = Q @ K.T / 2.0
    S[np.triu_indices(5, k=1)] = -np.inf
    E = np.exp(S - S.max(axis=1, keepdims=True))
    W = E / E.sum(axis=1, keepdims=True)
    check.value(solution.causal_attention(Q, K, V), W @ V)


@case()
def the_future_cannot_change_the_past(solution):
    rng = np.random.default_rng(2)
    Q, K, V = rng.normal(size=(5, 3)), rng.normal(size=(5, 3)), rng.normal(size=(5, 3))
    base = solution.causal_attention(Q, K, V)
    K2, V2, Q2 = K.copy(), V.copy(), Q.copy()
    K2[4], V2[4], Q2[4] = rng.normal(size=3), rng.normal(size=3), rng.normal(size=3)
    changed = solution.causal_attention(Q2, K2, V2)
    check.value(changed[:4], base[:4])


@case()
def the_present_can_change_the_present(solution):
    rng = np.random.default_rng(3)
    Q, K, V = rng.normal(size=(4, 3)), rng.normal(size=(4, 3)), rng.normal(size=(4, 3))
    V2 = V.copy()
    V2[3] += 5.0
    check.value(bool(np.allclose(solution.causal_attention(Q, K, V)[3], solution.causal_attention(Q, K, V2)[3])), False)


@case()
def each_row_is_a_real_average(solution):
    rng = np.random.default_rng(4)
    Q, K = rng.normal(size=(6, 3)), rng.normal(size=(6, 3))
    out = solution.causal_attention(Q, K, np.ones((6, 1)) * 3.0)
    check.value(out, np.full((6, 1), 3.0))


@case()
def large_scores_do_not_overflow(solution):
    out = solution.causal_attention(np.full((3, 2), 100.0), np.full((3, 2), 100.0), np.eye(3)[:, :2])
    check.finite(out)


@case()
def the_inputs_are_not_changed(solution):
    Q = np.ones((2, 2))
    V = np.array([[1.0, 2.0], [3.0, 4.0]])
    solution.causal_attention(Q, Q, V)
    check.value(Q, np.ones((2, 2)))
    check.value(V, [[1, 2], [3, 4]])


@case(check_type="shape")
def one_row_per_token(solution):
    check.shape(solution.causal_attention(np.ones((7, 4)), np.ones((7, 4)), np.ones((7, 5))), (7, 5))


@case(check_type="edge")
def value_rows_must_match(solution):
    check.raises(lambda: solution.causal_attention(np.ones((3, 2)), np.ones((3, 2)), np.ones((4, 2))), ValueError)


@case(check_type="edge")
def keys_must_match_queries(solution):
    check.raises(lambda: solution.causal_attention(np.ones((3, 2)), np.ones((3, 3)), np.ones((3, 2))), ValueError)
