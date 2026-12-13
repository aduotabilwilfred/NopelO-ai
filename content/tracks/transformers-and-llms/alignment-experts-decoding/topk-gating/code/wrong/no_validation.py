import numpy as np


import numpy as np


def topk_gate(logits, k):
    logits = np.asarray(logits, dtype=float)
    k = int(k)
    idx = np.argsort(-logits, axis=1, kind="stable")[:, :k]
    top = np.take_along_axis(logits, idx, axis=1)
    top = top - top.max(axis=1, keepdims=True)
    e = np.exp(top)
    weights = e / e.sum(axis=1, keepdims=True)
    out = np.zeros_like(logits)
    np.put_along_axis(out, idx, weights, axis=1)
    return out
