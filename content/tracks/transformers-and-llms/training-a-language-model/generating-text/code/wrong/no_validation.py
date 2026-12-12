import numpy as np


import numpy as np


def generate(W, start, n, temperature=1.0, seed=0):
    W = np.asarray(W, dtype=float)
    rng = np.random.default_rng(seed)
    out = np.zeros(n, dtype=int)
    current = int(start)
    for i in range(n):
        z = W[current] / temperature
        p = np.exp(z - z.max())
        p = p / p.sum()
        current = int(rng.choice(len(p), p=p))
        out[i] = current
    return out
