import numpy as np


def clip_by_norm(g, max_norm):
    if max_norm <= 0:
        raise ValueError("max_norm must be positive")
    a = np.array(g, dtype=float)
    norm = np.sqrt((a * a).sum())
    if norm > max_norm:
        a = a * (max_norm / norm)
    return a
