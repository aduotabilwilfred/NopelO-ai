import numpy as np


def hash_codes(X, planes):
    X = np.asarray(X, dtype=float)
    P = np.asarray(planes, dtype=float)
    if X.ndim != 2 or P.ndim != 2 or X.shape[1] != P.shape[1] or not (1 <= P.shape[0] <= 30):
        raise ValueError("need X (n, d) and planes (b, d) with 1 <= b <= 30")
    bits = (X @ P.T) > np.abs(X @ P.T).mean()
    weights = 1 << np.arange(P.shape[0])
    return (bits.astype(np.int64) * weights).sum(axis=1)
