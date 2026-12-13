import numpy as np


import numpy as np


def _topk_gate(logits, k):
    idx = np.argsort(-logits, axis=1, kind="stable")[:, :k]
    top = np.take_along_axis(logits, idx, axis=1)
    top = top - top.max(axis=1, keepdims=True)
    e = np.exp(top)
    out = np.zeros_like(logits)
    np.put_along_axis(out, idx, e / e.sum(axis=1, keepdims=True), axis=1)
    return out


def moe_forward(X, gate_logits, expert_weights, k):
    X = np.asarray(X, dtype=float)
    gate_logits = np.asarray(gate_logits, dtype=float)
    W = np.asarray(expert_weights, dtype=float)
    if X.ndim != 2 or gate_logits.ndim != 2 or W.ndim != 3:
        raise ValueError("X (N, d), gate_logits (N, E) and expert_weights (E, d, h) are required")
    N, d = X.shape
    E = W.shape[0]
    g = _topk_gate(gate_logits, int(k))
    expert_out = np.einsum("nd,edh->neh", X, W)
    return np.einsum("ne,neh->nh", g, expert_out)
