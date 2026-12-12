import numpy as np


def embed(ids, E):
    E = np.asarray(E)
    a = np.asarray(ids, dtype=int)
    if a.size and a.max() >= E.shape[0]:
        raise ValueError('out of range')
    return E[a].copy()
