import numpy as np


def clip_by_norm(g, max_norm):
    if max_norm <= 0:
        raise ValueError('max_norm')
    a = np.array(g, dtype=float)
    norm = np.sqrt((a * a).sum())
    with np.errstate(all='ignore'):
        return a * (max_norm / norm)
