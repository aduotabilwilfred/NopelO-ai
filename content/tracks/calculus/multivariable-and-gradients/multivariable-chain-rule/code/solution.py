import numpy as np


def vjp(grad_out, J):
    g = np.asarray(grad_out, dtype=float)
    M = np.asarray(J, dtype=float)
    if g.ndim != 1 or M.ndim != 2 or g.size != M.shape[0]:
        raise ValueError("grad_out must be (m,) and J must be (m, n)")
    return g @ M
