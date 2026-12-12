import numpy as np


import numpy as np


def ridge_fit(X, y, alpha):
    X = np.asarray(X, dtype=float)
    y = np.asarray(y, dtype=float)
    if X.ndim != 2 or y.ndim != 1 or X.shape[0] != y.shape[0] or X.shape[0] < 1 or alpha < 0:
        raise ValueError("bad shapes or a negative alpha")
    A = np.hstack([np.ones((X.shape[0], 1)), X])
    penalty = alpha * len(y) * np.eye(A.shape[1])
    penalty[0, 0] = 0.0
    return np.linalg.pinv(A.T @ A + penalty) @ (A.T @ y)
