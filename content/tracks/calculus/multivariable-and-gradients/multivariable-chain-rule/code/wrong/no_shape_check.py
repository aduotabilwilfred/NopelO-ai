import numpy as np


def vjp(grad_out, J):
    return np.asarray(grad_out, dtype=float) @ np.asarray(J, dtype=float)
