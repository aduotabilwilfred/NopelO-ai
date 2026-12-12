import numpy as np


def clip_by_norm(g, max_norm):
    if max_norm <= 0:
        raise ValueError('max_norm')
    a = np.asarray(g, dtype=float)
    norm = np.sqrt((a * a).sum())
    if norm > max_norm:
        a *= max_norm / norm
    return a
