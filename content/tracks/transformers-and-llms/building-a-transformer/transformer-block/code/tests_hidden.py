import numpy as np
from nopelo_testing import case, check


def _params(seed, d=8, H=2, hidden=16):
    rng = np.random.default_rng(seed)
    r = lambda *s: rng.normal(size=s) * 0.4
    return {
        "n_heads": H,
        "ln1_g": 1 + r(d), "ln1_b": r(d), "ln2_g": 1 + r(d), "ln2_b": r(d),
        "Wq": r(d, d), "Wk": r(d, d), "Wv": r(d, d), "Wo": r(d, d),
        "W1": r(d, hidden), "b1": r(hidden), "W2": r(hidden, d), "b2": r(d),
    }


def _ln(z, g, b):
    m = z.mean(axis=-1, keepdims=True)
    v = z.var(axis=-1, keepdims=True)
    return (z - m) / np.sqrt(v + 1e-5) * g + b


def _reference(x, p):
    T, d = x.shape
    H = p["n_heads"]
    dh = d // H
    h = _ln(x, p["ln1_g"], p["ln1_b"])
    Q, K, V = h @ p["Wq"], h @ p["Wk"], h @ p["Wv"]
    outs = []
    for i in range(H):
        s = slice(i * dh, (i + 1) * dh)
        S = Q[:, s] @ K[:, s].T / np.sqrt(dh)
        S[np.triu_indices(T, k=1)] = -np.inf
        E = np.exp(S - S.max(axis=1, keepdims=True))
        outs.append(E / E.sum(axis=1, keepdims=True) @ V[:, s])
    x = x + np.concatenate(outs, axis=1) @ p["Wo"]
    h = _ln(x, p["ln2_g"], p["ln2_b"])
    g = h @ p["W1"] + p["b1"]
    g = 0.5 * g * (1 + np.tanh(np.sqrt(2 / np.pi) * (g + 0.044715 * g ** 3)))
    return x + g @ p["W2"] + p["b2"]


@case()
def matches_the_reference_with_two_heads(solution):
    x = np.random.default_rng(10).normal(size=(5, 8))
    p = _params(1)
    check.value(solution.transformer_block(x, p), _reference(x, p))


@case()
def matches_the_reference_with_four_heads(solution):
    x = np.random.default_rng(11).normal(size=(6, 8))
    p = _params(2, H=4)
    check.value(solution.transformer_block(x, p), _reference(x, p))


@case()
def one_head(solution):
    x = np.random.default_rng(12).normal(size=(4, 8))
    p = _params(3, H=1)
    check.value(solution.transformer_block(x, p), _reference(x, p))


@case()
def the_future_cannot_change_the_past(solution):
    rng = np.random.default_rng(13)
    x = rng.normal(size=(6, 8))
    p = _params(4)
    base = solution.transformer_block(x, p)
    y = x.copy()
    y[5] = rng.normal(size=8) * 3
    check.value(solution.transformer_block(y, p)[:5], base[:5])


@case()
def a_token_can_see_the_past(solution):
    rng = np.random.default_rng(14)
    x = rng.normal(size=(5, 8))
    p = _params(5)
    y = x.copy()
    y[0] = rng.normal(size=8) * 3
    check.value(bool(np.allclose(solution.transformer_block(y, p)[4], solution.transformer_block(x, p)[4])), False)


@case()
def a_single_token(solution):
    x = np.random.default_rng(15).normal(size=(1, 8))
    p = _params(6)
    check.value(solution.transformer_block(x, p), _reference(x, p))


@case()
def stacking_two_blocks(solution):
    x = np.random.default_rng(16).normal(size=(4, 8))
    p, q = _params(7), _params(8)
    check.value(solution.transformer_block(solution.transformer_block(x, p), q), _reference(_reference(x, p), q))


@case()
def the_inputs_are_not_changed(solution):
    x = np.random.default_rng(17).normal(size=(3, 8))
    p = _params(9)
    x0, wq0 = x.copy(), p["Wq"].copy()
    solution.transformer_block(x, p)
    check.value(x, x0)
    check.value(p["Wq"], wq0)


@case(check_type="shape")
def shape_in_shape_out(solution):
    check.shape(solution.transformer_block(np.zeros((7, 8)), _params(10)), (7, 8))


@case(check_type="edge")
def heads_must_divide_the_width(solution):
    check.raises(lambda: solution.transformer_block(np.ones((3, 8)), _params(11, H=3)), ValueError)


@case(check_type="edge")
def zero_heads_raises(solution):
    check.raises(lambda: solution.transformer_block(np.ones((3, 8)), _params(12, H=0)), ValueError)
