import numpy as np
from nopelo_testing import case, check


def _full_causal(Q, K, V):
    d = Q.shape[1]
    S = Q @ K.T / np.sqrt(d)
    S = np.where(np.tril(np.ones_like(S)) > 0, S, -np.inf)
    S = S - S.max(axis=1, keepdims=True)
    P = np.exp(S); P = P / P.sum(axis=1, keepdims=True)
    return P @ V


@case()
def decoding_step_by_step_matches_full_causal_attention(solution):
    rng = np.random.default_rng(0)
    Q = rng.normal(size=(6, 4)); K = rng.normal(size=(6, 4)); V = rng.normal(size=(6, 3))
    full = _full_causal(Q, K, V)
    ck, cv = np.zeros((0, 4)), np.zeros((0, 3))
    for t in range(6):
        out, ck, cv = solution.attend_with_cache(Q[t], K[t], V[t], ck, cv)
        check.value(out, full[t])
    check.value(ck, K)
    check.value(cv, V)


@case()
def an_empty_cache_attends_only_to_the_new_token(solution):
    out, K, V = solution.attend_with_cache(np.array([1.0, 2.0]), np.array([3.0, 4.0]), np.array([7.0, 8.0]), np.zeros((0, 2)), np.zeros((0, 2)))
    check.value(out, [7.0, 8.0])
    check.shape(K, (1, 2))


@case()
def the_new_entry_is_appended_last(solution):
    _, K, V = solution.attend_with_cache(np.zeros(2), np.array([9.0, 9.0]), np.array([5.0]), np.array([[1.0, 1.0], [2.0, 2.0]]), np.array([[1.0], [2.0]]))
    check.value(K[-1], [9.0, 9.0])
    check.value(V[:, 0], [1.0, 2.0, 5.0])


@case()
def the_scores_are_scaled_by_root_d(solution):
    q = np.array([2.0, 0.0, 0.0, 0.0]); k0 = np.array([1.0, 0.0, 0.0, 0.0]); k1 = np.zeros(4)
    out, _, _ = solution.attend_with_cache(q, k1, np.array([0.0]), k0[None, :], np.array([[1.0]]))
    w_expected = np.exp(1.0) / (np.exp(1.0) + 1.0)
    check.value(out, [w_expected])


@case()
def the_weights_follow_a_softmax(solution):
    q = np.array([1.0])
    out, _, _ = solution.attend_with_cache(q, np.array([3.0]), np.array([10.0]), np.array([[0.0]]), np.array([[0.0]]))
    w1 = np.exp(3.0) / (1 + np.exp(3.0))
    check.value(out, [10.0 * w1])


@case(check_type="edge")
def large_scores_do_not_overflow(solution):
    out, _, _ = solution.attend_with_cache(np.array([1000.0]), np.array([1000.0]), np.array([5.0]), np.array([[1000.0]]), np.array([[1.0]]))
    check.finite(out)
    check.value(out, [3.0])


@case()
def the_caches_you_pass_in_are_not_changed(solution):
    ck = np.array([[1.0]]); cv = np.array([[2.0]])
    solution.attend_with_cache(np.zeros(1), np.array([1.0]), np.array([4.0]), ck, cv)
    check.value(ck, [[1.0]])
    check.value(cv, [[2.0]])


@case(check_type="shape")
def shapes(solution):
    out, K, V = solution.attend_with_cache(np.ones(4), np.ones(4), np.ones(3), np.ones((5, 4)), np.ones((5, 3)))
    check.shape(out, (3,))
    check.shape(K, (6, 4))
    check.shape(V, (6, 3))


@case(check_type="edge")
def a_key_of_the_wrong_size_raises(solution):
    check.raises(lambda: solution.attend_with_cache(np.ones(4), np.ones(3), np.ones(2), np.ones((1, 4)), np.ones((1, 2))), ValueError)


@case(check_type="edge")
def a_nan_in_the_query_raises(solution):
    check.raises(lambda: solution.attend_with_cache(np.array([np.nan, 1.0]), np.ones(2), np.ones(2), np.ones((1, 2)), np.ones((1, 2))), ValueError)


@case(check_type="edge")
def a_value_cache_of_the_wrong_length_raises(solution):
    check.raises(lambda: solution.attend_with_cache(np.ones(2), np.ones(2), np.ones(2), np.ones((3, 2)), np.ones((2, 2))), ValueError)
