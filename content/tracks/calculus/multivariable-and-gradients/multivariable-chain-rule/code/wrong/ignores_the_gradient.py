import numpy as np


def vjp(grad_out, J):
    return np.asarray(J, dtype=float).sum(axis=0)
