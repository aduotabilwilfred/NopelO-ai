import numpy as np


import numpy as np


def train_logistic(X, y, steps=500, lr=0.5):
    X = np.asarray(X, dtype=float)
    y = np.asarray(y, dtype=float)
    if X.ndim != 2 or y.ndim != 1 or X.shape[0] != y.shape[0] or X.shape[0] < 1:
        raise ValueError("X must be (n, d) and y must be (n,)")
    if not np.all((y == 0) | (y == 1)) or steps < 0 or lr <= 0:
        raise ValueError("y must hold 0s and 1s, and steps and lr must be valid")
    A = np.hstack([np.ones((X.shape[0], 1)), X])
    theta = np.random.default_rng(0).normal(size=A.shape[1]) * 0.1
    for _ in range(steps):
        z = np.clip(A @ theta, -500, 500)
        p = 1.0 / (1.0 + np.exp(-z))
        theta = theta - lr * (A.T @ (p - y)) / len(y)
    return theta
