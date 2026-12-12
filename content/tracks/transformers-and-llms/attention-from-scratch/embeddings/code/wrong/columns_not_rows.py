import numpy as np


def embed(ids, E):
    E = np.asarray(E)
    a = np.asarray(ids)
    if a.size and (a.min() < 0 or a.max() >= E.shape[0]):
        raise ValueError('bad ids')
    return E.T[a].copy() if a.size and a.max() < E.shape[1] else E[a].copy()
