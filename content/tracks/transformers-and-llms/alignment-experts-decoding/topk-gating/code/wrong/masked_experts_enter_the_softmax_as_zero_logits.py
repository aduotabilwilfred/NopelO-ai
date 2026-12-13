import numpy as np


import numpy as np


def topk_gate(logits, k):
    logits = np.asarray(logits, dtype=float)
    if logits.ndim != 2 or int(k) != k or not (1 <= k <= logits.shape[1]):
        raise ValueError("logits must be 2-D and k an integer in [1, number of experts]")
    k = int(k)
    idx = np.argsort(-logits, axis=1, kind="stable")[:, :k]
    top = np.take_along_axis(logits, idx, axis=1)
    top = top - top.max(axis=1, keepdims=True)
    e = np.exp(top)
    weights = e / e.sum(axis=1, keepdims=True)
    masked = np.zeros_like(logits)
    np.put_along_axis(masked, idx, top, axis=1)
    e2 = np.exp(masked)
    return e2 / e2.sum(axis=1, keepdims=True)
