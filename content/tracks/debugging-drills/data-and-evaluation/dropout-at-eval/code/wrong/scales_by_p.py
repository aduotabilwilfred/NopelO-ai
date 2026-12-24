import numpy as np


def dropout(x, p, training, seed):
    x = np.asarray(x, dtype=float)
    if not (0 <= p < 1):
        raise ValueError("p must be in [0, 1)")
    if not training or p == 0:
        return x.copy()
    rng = np.random.default_rng(seed)
    mask = rng.random(x.shape) >= p
    return x * mask / p if p else x * mask
