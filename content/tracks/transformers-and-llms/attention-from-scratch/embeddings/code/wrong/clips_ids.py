import numpy as np


def embed(ids, E):
    E = np.asarray(E)
    a = np.clip(np.asarray(ids, dtype=int), 0, E.shape[0] - 1)
    return E[a].copy()
