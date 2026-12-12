import numpy as np


import numpy as np


def train_mlp(X, y, params, lr, steps):
    X = np.asarray(X, dtype=float)
    y = np.asarray(y, dtype=float)
    W1, b1, W2, b2 = [np.array(p, dtype=float) for p in params]
    if X.ndim != 2 or y.ndim != 1 or X.shape[0] != y.shape[0] or X.shape[0] == 0:
        raise ValueError("X must be (n, d) and y must be (n,)")
    if W1.shape[0] != X.shape[1] or W1.shape[1] != b1.shape[0] or W2.shape != (b1.shape[0],) or b2.shape != ():
        raise ValueError("parameter shapes do not fit")
    if lr <= 0 or steps < 0:
        raise ValueError("lr must be positive and steps non-negative")
    n = X.shape[0]
    losses = []
    for _ in range(steps):
        h = np.tanh(X @ W1 + b1)
        err = h @ W2 + b2 - y
        losses.append(float(np.mean(err ** 2)))
        dpred = 2.0 * err / n
        dW2 = h.T @ dpred
        db2 = dpred.sum()
        dz1 = np.outer(dpred, W2) * (1.0 - h ** 2)
        dW1 = X.T @ dz1
        db1 = dz1.sum(axis=0)
        W1 = W1 + lr * dW1
        b1 = b1 + lr * db1
        W2 = W2 + lr * dW2
        b2 = b2 + lr * db2
    h = np.tanh(X @ W1 + b1)
    losses.append(float(np.mean((h @ W2 + b2 - y) ** 2)))
    return (W1, b1, W2, b2), np.array(losses)
