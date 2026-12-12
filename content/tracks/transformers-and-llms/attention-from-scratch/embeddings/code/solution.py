import numpy as np


def embed(ids, E):
    E = np.asarray(E)
    if E.ndim != 2:
        raise ValueError("E must be 2-D")
    a = np.asarray(ids)
    if a.size == 0:
        return np.zeros((0, E.shape[1]), dtype=E.dtype)
    if a.ndim != 1 or not np.issubdtype(a.dtype, np.integer):
        raise ValueError("ids must be a 1-D sequence of integers")
    if a.min() < 0 or a.max() >= E.shape[0]:
        raise ValueError("token id out of range")
    return E[a].copy()
