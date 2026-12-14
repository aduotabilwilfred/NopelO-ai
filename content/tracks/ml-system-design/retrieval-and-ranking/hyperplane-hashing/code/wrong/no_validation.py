import numpy as np


def hash_codes(X, planes):
    X = np.asarray(X, dtype=float)
    P = np.asarray(planes, dtype=float)
    bits = (X @ P.T) > 0
    weights = 1 << np.arange(P.shape[0])
    return (bits.astype(np.int64) * weights).sum(axis=1)
