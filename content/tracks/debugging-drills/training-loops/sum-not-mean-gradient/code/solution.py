import numpy as np


def sgd_step(w, X, y, lr):
    X = np.asarray(X, dtype=float)
    y = np.asarray(y, dtype=float)
    w = np.asarray(w, dtype=float)
    err = X @ w - y
    grad = 2 * X.T @ err / len(y)
    return w - lr * grad
