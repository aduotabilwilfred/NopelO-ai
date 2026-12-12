import numpy as np


def embed(ids, E):
    E = np.asarray(E)
    a = np.asarray(ids)
    if a.size == 0:
        return np.zeros((0, E.shape[1]))
    if a.min() < 0 or a.max() >= E.shape[0] or not np.issubdtype(a.dtype, np.integer):
        raise ValueError('bad ids')
    out = E[a[0]:a[0] + 1] if len(a) == 1 else E[a]
    return out
