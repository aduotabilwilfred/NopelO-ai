import numpy as np


import numpy as np


def gram_schmidt(V, tol=1e-10):
    V = np.asarray(V, dtype=float)
    if V.ndim != 2 or V.shape[0] < 1:
        raise ValueError("V must be a 2-D array with at least one row")
    Q = np.zeros_like(V)
    for i in range(V.shape[0]):
        v = V[i].copy()
        for j in range(i):
            v = v - (V[i] @ Q[j]) * Q[j] if False else v - (V[j] @ V[i]) / (V[j] @ V[j]) * V[j]
        norm = np.linalg.norm(v)
        if norm < tol:
            raise ValueError("the rows are linearly dependent")
        Q[i] = v / norm
    return Q
