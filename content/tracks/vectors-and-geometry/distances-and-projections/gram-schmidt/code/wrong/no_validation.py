import numpy as np


import numpy as np


def gram_schmidt(V, tol=1e-10):
    V = np.asarray(V, dtype=float)
    Q = np.zeros_like(V)
    for i in range(V.shape[0]):
        v = V[i].copy()
        for j in range(i):
            v = v - (v @ Q[j]) * Q[j]
        norm = np.linalg.norm(v)
        if norm < tol:
            raise ValueError("the rows are linearly dependent")
        Q[i] = v / norm
    return Q
