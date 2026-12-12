import numpy as np


def vjp(grad_out, J):
    g = np.asarray(grad_out, dtype=float)
    M = np.asarray(J, dtype=float)
    return (g[:, None] * M).sum(axis=1)
