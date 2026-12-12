import numpy as np


def clip_by_norm(g, max_norm):
    if max_norm <= 0:
        raise ValueError('max_norm')
    a = np.array(g, dtype=float)
    if a.ndim < 2:
        n = np.sqrt((a * a).sum())
        return a * (max_norm / n) if n > max_norm else a
    n = np.sqrt((a * a).sum(axis=-1, keepdims=True))
    return np.where(n > max_norm, a * (max_norm / np.where(n == 0, 1, n)), a)
