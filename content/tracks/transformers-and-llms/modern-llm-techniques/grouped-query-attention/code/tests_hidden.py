import numpy as np
from nopelo_testing import case, check


def _head(q, K, V):
    s = K @ q / np.sqrt(len(q))
    w = np.exp(s - s.max()); w /= w.sum()
    return w @ V


@case()
def neighbouring_heads_share_a_group(solution):
    rng = np.random.default_rng(0)
    Q = rng.normal(size=(4, 3)); K = rng.normal(size=(2, 5, 3)); V = rng.normal(size=(2, 5, 2))
    out = solution.grouped_query_attention(Q, K, V)
    for i, j in enumerate([0, 0, 1, 1]):
        check.value(out[i], _head(Q[i], K[j], V[j]))


@case()
def with_g_equal_to_h_it_is_multi_head_attention(solution):
    rng = np.random.default_rng(1)
    Q = rng.normal(size=(3, 4)); K = rng.normal(size=(3, 6, 4)); V = rng.normal(size=(3, 6, 4))
    out = solution.grouped_query_attention(Q, K, V)
    for i in range(3):
        check.value(out[i], _head(Q[i], K[i], V[i]))


@case()
def with_one_kv_head_every_head_shares_it(solution):
    rng = np.random.default_rng(2)
    Q = rng.normal(size=(4, 2)); K = rng.normal(size=(1, 3, 2)); V = rng.normal(size=(1, 3, 5))
    out = solution.grouped_query_attention(Q, K, V)
    for i in range(4):
        check.value(out[i], _head(Q[i], K[0], V[0]))


@case()
def heads_with_the_same_query_in_one_group_agree(solution):
    q = np.array([[1.0, 2.0], [1.0, 2.0], [1.0, 2.0], [1.0, 2.0]])
    K = np.random.default_rng(3).normal(size=(2, 4, 2)); V = np.random.default_rng(4).normal(size=(2, 4, 3))
    out = solution.grouped_query_attention(q, K, V)
    check.value(out[0], out[1])
    check.value(out[2], out[3])
    check.value(bool(np.abs(out[0] - out[2]).max() > 1e-6), True)


@case()
def the_scores_are_scaled_by_root_d(solution):
    Q = np.array([[2.0, 0.0, 0.0, 0.0]])
    K = np.array([[[1.0, 0.0, 0.0, 0.0], [0.0, 0.0, 0.0, 0.0]]])
    V = np.array([[[1.0], [0.0]]])
    check.value(solution.grouped_query_attention(Q, K, V), [[np.exp(1.0) / (np.exp(1.0) + 1.0)]])


@case(check_type="edge")
def large_scores_do_not_overflow(solution):
    out = solution.grouped_query_attention(np.array([[1000.0]]), np.array([[[1000.0], [999.0]]]), np.array([[[1.0], [0.0]]]))
    check.finite(out)


@case()
def the_inputs_are_not_changed(solution):
    Q = np.ones((2, 2)); K = np.ones((1, 2, 2)); V = np.ones((1, 2, 2))
    solution.grouped_query_attention(Q, K, V)
    check.value(Q, np.ones((2, 2)))
    check.value(K, np.ones((1, 2, 2)))


@case(check_type="shape")
def output_shape(solution):
    check.shape(solution.grouped_query_attention(np.ones((8, 4)), np.ones((2, 5, 4)), np.ones((2, 5, 6))), (8, 6))


@case(check_type="edge")
def heads_not_divisible_raises(solution):
    check.raises(lambda: solution.grouped_query_attention(np.ones((3, 2)), np.ones((2, 4, 2)), np.ones((2, 4, 2))), ValueError)


@case(check_type="edge")
def a_dimension_mismatch_raises(solution):
    check.raises(lambda: solution.grouped_query_attention(np.ones((2, 3)), np.ones((1, 4, 2)), np.ones((1, 4, 2))), ValueError)
