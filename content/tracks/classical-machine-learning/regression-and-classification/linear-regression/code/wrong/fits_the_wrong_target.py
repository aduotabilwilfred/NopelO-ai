import numpy as np


import numpy as np


def fit_linear(X, y):
    X = np.asarray(X, dtype=float)
    y = np.asarray(y, dtype=float)
    if X.ndim != 2 or y.ndim != 1 or X.shape[0] != y.shape[0] or X.shape[0] < 1:
        raise ValueError("X must be (n, d) and y must be (n,)")
    A = np.hstack([np.ones((X.shape[0], 1)), X])
    theta, *_ = np.linalg.lstsq(A, np.sign(y) * np.sqrt(np.abs(y)), rcond=None)
    return theta
