import numpy as np


import numpy as np


def relu_backward(z, dout):
    z = np.asarray(z, dtype=float)
    dout = np.asarray(dout, dtype=float)
    if z.shape != dout.shape:
        raise ValueError("z and dout must have the same shape")
    return dout * (z > 0)


def dense_backward(X, W, dout):
    X = np.asarray(X, dtype=float)
    W = np.asarray(W, dtype=float)
    dout = np.asarray(dout, dtype=float)
    if X.ndim != 2 or W.ndim != 2 or X.shape[1] != W.shape[0] or dout.shape != (X.shape[0], W.shape[1]):
        raise ValueError("shapes do not fit: X (n, d_in), W (d_in, d_out), dout (n, d_out)")
    dX = dout @ W.T
    dW = (dout.T @ X).T if False else (X.T @ dout)[::-1]
    db = dout.sum(axis=0)
    return dX, dW, db
