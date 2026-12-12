import numpy as np
from nopelo_testing import case, check


def _small(seed=0, V=7, d=8, H=2, layers=1, hidden=16):
    rng = np.random.default_rng(seed)
    r = lambda *s: rng.normal(size=s) * 0.4
    blocks = []
    for _ in range(layers):
        blocks.append({
            "n_heads": H, "ln1_g": 1 + r(d), "ln1_b": r(d), "ln2_g": 1 + r(d), "ln2_b": r(d),
            "Wq": r(d, d), "Wk": r(d, d), "Wv": r(d, d), "Wo": r(d, d),
            "W1": r(d, hidden), "b1": r(hidden), "W2": r(hidden, d), "b2": r(d),
        })
    return {"tok_emb": r(V, d), "blocks": blocks, "lnf_g": 1 + r(d), "lnf_b": r(d)}


def _ref(ids, p, solution):
    emb = p["tok_emb"]
    x = emb[ids] + solution.positional_encoding(len(ids), emb.shape[1])
    for b in p["blocks"]:
        x = solution.transformer_block(x, b)
    return solution._ln(x, p["lnf_g"], p["lnf_b"]) @ emb.T


@case()
def two_layers(solution):
    p = _small(3, layers=2)
    ids = np.array([6, 6, 0, 2, 5, 1])
    check.value(solution.tiny_gpt_logits(ids, p), _ref(ids, p, solution))


@case()
def three_layers_in_order(solution):
    p = _small(4, layers=3, H=4)
    ids = np.array([1, 2, 3, 4])
    check.value(solution.tiny_gpt_logits(ids, p), _ref(ids, p, solution))


@case()
def one_token(solution):
    p = _small(5)
    ids = np.array([4])
    check.value(solution.tiny_gpt_logits(ids, p), _ref(ids, p, solution))


@case()
def the_future_cannot_change_the_past(solution):
    p = _small(6, layers=2)
    a = np.array([1, 2, 3, 4, 5])
    b = np.array([1, 2, 3, 0, 6])
    check.value(solution.tiny_gpt_logits(a, p)[:3], solution.tiny_gpt_logits(b, p)[:3])


@case()
def word_order_matters(solution):
    p = _small(7, layers=1)
    one = solution.tiny_gpt_logits(np.array([1, 2, 3]), p)[2]
    two = solution.tiny_gpt_logits(np.array([2, 1, 3]), p)[2]
    check.value(bool(np.abs(one - two).max() > 1e-6), True)


@case()
def the_same_token_in_two_places_differs(solution):
    p = _small(8, layers=0)
    out = solution.tiny_gpt_logits(np.array([2, 2]), p)
    check.value(bool(np.abs(out[0] - out[1]).max() > 1e-6), True)


@case()
def the_final_norm_is_applied(solution):
    p = _small(9, layers=0)
    ids = np.array([1, 2])
    p2 = dict(p, lnf_g=p["lnf_g"] * 2.0)
    check.value(solution.tiny_gpt_logits(ids, p2), solution.tiny_gpt_logits(ids, p) * 2.0 - 0.0 * 1 + (p2["lnf_b"] @ p["tok_emb"].T) - 2.0 * (p["lnf_b"] @ p["tok_emb"].T))


@case()
def the_inputs_are_not_changed(solution):
    p = _small(10)
    ids = np.array([0, 1, 2])
    emb0 = p["tok_emb"].copy()
    solution.tiny_gpt_logits(ids, p)
    check.value(p["tok_emb"], emb0)
    check.value(ids, [0, 1, 2])


@case(check_type="shape")
def one_row_of_scores_per_position(solution):
    check.shape(solution.tiny_gpt_logits(np.array([0, 1, 2, 3, 4, 5]), _small(11, V=9)), (6, 9))


@case(check_type="edge")
def an_id_outside_the_vocabulary_raises(solution):
    check.raises(lambda: solution.tiny_gpt_logits(np.array([0, 7]), _small(12)), ValueError)
    check.raises(lambda: solution.tiny_gpt_logits(np.array([-1, 2]), _small(12)), ValueError)


@case(check_type="edge")
def empty_ids_raise(solution):
    check.raises(lambda: solution.tiny_gpt_logits(np.array([], dtype=int), _small(13)), ValueError)
    check.raises(lambda: solution.tiny_gpt_logits(np.array([[1, 2]]), _small(13)), ValueError)
