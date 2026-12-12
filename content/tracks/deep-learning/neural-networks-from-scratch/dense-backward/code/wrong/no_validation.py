import numpy as np


import numpy as np


def relu_backward(z, dout):
    z = np.asarray(z, dtype=float)
    dout = np.asarray(dout, dtype=float)
    return dout * (z > 0)


def dense_backward(X, W, dout):
    X = np.asarray(X, dtype=float)
    W = np.asarray(W, dtype=float)
    dout = np.asarray(dout, dtype=float)
    dX = dout @ W.T
    dW = X.T @ dout
    db = dout.sum(axis=0)
    return dX, dW, db
