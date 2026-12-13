import numpy as np


import numpy as np


def signed_distance(X, w, b):
    X = np.asarray(X, dtype=float)
    w = np.asarray(w, dtype=float)
    if X.ndim != 2 or w.ndim != 1 or w.size == 0 or X.shape[1] != w.size:
        raise ValueError("X must be (N, d) and w a vector of length d")
    norm = np.linalg.norm(w)
    if norm == 0.0:
        raise ValueError("w must not be the zero vector")
    return np.abs(X @ w + b) / norm
