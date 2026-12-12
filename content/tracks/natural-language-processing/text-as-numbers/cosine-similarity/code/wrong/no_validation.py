import numpy as np


import numpy as np


def cosine_similarity_matrix(X):
    X = np.asarray(X, dtype=float)
    X = np.atleast_2d(X) if X.size else X
    norms = np.linalg.norm(X, axis=1, keepdims=True)
    unit = np.divide(X, norms, out=np.zeros_like(X), where=norms > 0)
    return np.clip(unit @ unit.T, -1.0, 1.0)
