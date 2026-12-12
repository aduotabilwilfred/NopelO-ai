import numpy as np
from nopelo_testing import case, check


def _reference(X, Wq, Wk, Wv):
    Q, K, V = X @ Wq, X @ Wk, X @ Wv
    S = Q @ K.T / np.sqrt(Q.shape[1])
    E = np.exp(S - S.max(axis=1, keepdims=True))
    W = E / E.sum(axis=1, keepdims=True)
    return W @ V, W


@case()
def matches_the_formula_with_different_maps(solution):
    rng = np.random.default_rng(1)
    X, Wq, Wk, Wv = rng.normal(size=(4, 6)), rng.normal(size=(6, 3)), rng.normal(size=(6, 3)), rng.normal(size=(6, 5))
    out, w = solution.self_attention(X, Wq, Wk, Wv)
    ref_out, ref_w = _reference(X, Wq, Wk, Wv)
    check.value(w, ref_w)
    check.value(out, ref_out)


@case()
def queries_and_keys_are_different_maps(solution):
    rng = np.random.default_rng(2)
    X, Wq, Wk, Wv = rng.normal(size=(3, 3)), rng.normal(size=(3, 3)), rng.normal(size=(3, 3)), np.eye(3)
    out, w = solution.self_attention(X, Wq, Wk, Wv)
    check.value(w, _reference(X, Wq, Wk, Wv)[1])
    check.value(bool(np.allclose(w, _reference(X, Wk, Wq, Wv)[1])), False)


@case()
def identical_tokens_attend_equally(solution):
    X = np.tile([[1.0, 2.0, 3.0]], (4, 1))
    rng = np.random.default_rng(3)
    out, w = solution.self_attention(X, rng.normal(size=(3, 2)), rng.normal(size=(3, 2)), rng.normal(size=(3, 2)))
    check.value(w, np.full((4, 4), 0.25))


@case()
def shuffling_the_tokens_shuffles_the_output(solution):
    rng = np.random.default_rng(4)
    X, Wq, Wk, Wv = rng.normal(size=(5, 4)), rng.normal(size=(4, 4)), rng.normal(size=(4, 4)), rng.normal(size=(4, 4))
    perm = np.array([3, 0, 4, 1, 2])
    out, _ = solution.self_attention(X, Wq, Wk, Wv)
    out2, _ = solution.self_attention(X[perm], Wq, Wk, Wv)
    check.value(out2, out[perm])


@case()
def the_output_is_a_mix_of_the_values(solution):
    rng = np.random.default_rng(5)
    X, Wq, Wk = rng.normal(size=(4, 3)), rng.normal(size=(3, 3)), rng.normal(size=(3, 3))
    out, _ = solution.self_attention(X, Wq, Wk, np.ones((3, 1)) * 2.0)
    V = X @ (np.ones((3, 1)) * 2.0)
    check.bounded(out, V.min() - 1e-9, V.max() + 1e-9)


@case()
def large_scores_do_not_overflow(solution):
    X = np.array([[100.0, 0.0], [0.0, 100.0]])
    out, w = solution.self_attention(X, np.eye(2) * 10, np.eye(2) * 10, np.eye(2))
    check.finite(out)
    check.value(w.sum(axis=1), [1, 1])


@case()
def inputs_are_not_changed(solution):
    X, W = np.eye(2), np.eye(2)
    solution.self_attention(X, W, W, W)
    check.value(X, np.eye(2))
    check.value(W, np.eye(2))


@case(check_type="shape")
def output_and_weight_shapes(solution):
    out, w = solution.self_attention(np.ones((6, 8)), np.ones((8, 4)), np.ones((8, 4)), np.ones((8, 5)))
    check.shape(out, (6, 5))
    check.shape(w, (6, 6))


@case(check_type="edge")
def width_mismatch_raises(solution):
    check.raises(lambda: solution.self_attention(np.ones((3, 4)), np.ones((5, 2)), np.ones((5, 2)), np.ones((5, 2))), ValueError)


@case(check_type="edge")
def query_and_key_widths_must_match(solution):
    check.raises(lambda: solution.self_attention(np.ones((3, 4)), np.ones((4, 2)), np.ones((4, 3)), np.ones((4, 2))), ValueError)
