import numpy as np


import numpy as np


def generate(W, start, n, temperature=1.0, seed=0):
    W = np.asarray(W, dtype=float)
    if W.ndim != 2 or W.shape[0] != W.shape[1]:
        raise ValueError("W must be a square table")
    if not 0 <= start < W.shape[0] or n < 0 or temperature <= 0:
        raise ValueError("invalid start, n or temperature")
    rng = np.random.default_rng(seed)
    out = np.zeros(n + 1, dtype=int)
    current = int(start)
    out[0] = current
    for i in range(n):
        z = W[current] / temperature
        p = np.exp(z - z.max())
        p = p / p.sum()
        current = int(rng.choice(len(p), p=p))
        out[i + 1] = current
    return out
