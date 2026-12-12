import numpy as np


def embed(ids, E):
    E = np.asarray(E)
    a = np.asarray(ids).astype(int)
    if a.size and (a.min() < 0 or a.max() >= E.shape[0]):
        raise ValueError('out of range')
    return E[a].copy()
