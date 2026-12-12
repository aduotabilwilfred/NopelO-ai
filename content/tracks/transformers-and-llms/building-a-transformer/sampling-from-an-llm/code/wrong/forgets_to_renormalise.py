import numpy as np


import numpy as np


def sample_next(logits, temperature=1.0, top_k=0, top_p=1.0, seed=0):
    z = np.asarray(logits, dtype=float)
    if z.ndim != 1 or z.size == 0:
        raise ValueError("logits must be a non-empty 1-D array")
    if temperature <= 0 or top_k < 0 or not 0 < top_p <= 1:
        raise ValueError("invalid sampling settings")
    z = z / temperature
    p = np.exp(z - z.max())
    p = p / p.sum()
    order = np.argsort(-p, kind="stable")
    limit = len(p) if top_k == 0 else min(top_k, len(p))
    keep, total = [], 0.0
    for idx in order[:limit]:
        keep.append(idx)
        total += p[idx]
        if total >= top_p:
            break
    q = np.zeros_like(p)
    q[keep] = p[keep]
    q = q / q.sum() if len(keep) == len(q) else q
    return int(np.random.default_rng(seed).choice(len(q), p=q))
