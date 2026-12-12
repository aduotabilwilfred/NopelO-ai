import numpy as np


import numpy as np


def cosine_similarity_matrix(X):
    X = np.asarray(X, dtype=float)
    if X.ndim != 2 or X.shape[0] < 1:
        raise ValueError("X must be a 2-D matrix with at least one row")
    norms = np.linalg.norm(X, axis=1, keepdims=True)
    unit = np.divide(X, norms, out=np.zeros_like(X), where=norms > 0)
    return 1.0 - np.clip(unit @ unit.T, -1.0, 1.0)
