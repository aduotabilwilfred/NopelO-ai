import numpy as np


def train_logistic(X, y, lr, steps):
    X = np.asarray(X, dtype=float)
    y = np.asarray(y, dtype=float)
    n, d = X.shape
    w = np.zeros(d)
    b = 0.0
    for _ in range(steps):
        p = 1.0 / (1.0 + np.exp(-(X @ w + b)))
        gw = X.T @ (y - p) / n
        gb = np.mean(p - y)
        w = w - lr * gw
        b = b - lr * gb
    return w, b
