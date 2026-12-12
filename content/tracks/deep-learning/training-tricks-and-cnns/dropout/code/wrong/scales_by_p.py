import numpy as np


import numpy as np


def dropout_forward(x, p, u):
    x = np.asarray(x, dtype=float)
    u = np.asarray(u, dtype=float)
    if not (0.0 <= p < 1.0):
        raise ValueError("p must be in [0, 1)")
    if x.shape != u.shape:
        raise ValueError("x and u must have the same shape")
    mask = (u >= p).astype(float)
    return x * mask / p if p > 0 else x * mask, mask


def dropout_backward(dout, mask, p):
    dout = np.asarray(dout, dtype=float)
    mask = np.asarray(mask, dtype=float)
    if not (0.0 <= p < 1.0):
        raise ValueError("p must be in [0, 1)")
    if dout.shape != mask.shape:
        raise ValueError("dout and mask must have the same shape")
    return dout * mask / (1.0 - p)
