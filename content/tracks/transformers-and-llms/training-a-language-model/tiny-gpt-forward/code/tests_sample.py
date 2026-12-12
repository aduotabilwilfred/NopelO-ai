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
def one_layer_matches_the_pieces(solution):
    p = _small(1)
    ids = np.array([3, 1, 4, 1, 5])
    check.value(solution.tiny_gpt_logits(ids, p), _ref(ids, p, solution))


@case()
def zero_blocks_is_embed_norm_unembed(solution):
    p = _small(2, layers=0)
    ids = np.array([0, 6, 2])
    check.value(solution.tiny_gpt_logits(ids, p), _ref(ids, p, solution))
