import numpy as np


import numpy as np


def dense_forward(X, W, b, activation="relu"):
    X = np.asarray(X, dtype=float)
    W = np.asarray(W, dtype=float)
    b = np.asarray(b, dtype=float)
    if X.ndim != 2 or W.ndim != 2 or b.ndim != 1 or X.shape[1] != W.shape[0] or W.shape[1] != b.shape[0]:
        raise ValueError("shapes must be X (n, d_in), W (d_in, d_out), b (d_out,)")
    z = X @ W + b
    if activation == "relu":
        return np.maximum(z, 0.0)
    if activation == "sigmoid":
        out = np.empty_like(z)
        pos = z >= 0
        out[pos] = 1.0 / (1.0 + np.exp(-z[pos]))
        e = np.exp(z[~pos])
        out[~pos] = e / (1.0 + e)
        return out
    if activation == "tanh":
        return 1.0 / (1.0 + np.exp(-z))
    if activation == "identity":
        return z
    raise ValueError("unknown activation: " + str(activation))
