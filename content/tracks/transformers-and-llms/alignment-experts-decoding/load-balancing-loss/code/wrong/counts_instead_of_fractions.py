import numpy as np


import numpy as np


def load_balancing_loss(probs):
    P = np.asarray(probs, dtype=float)
    if P.ndim != 2 or P.shape[0] < 1 or P.shape[1] < 1 or np.any(P < 0) or not np.allclose(P.sum(axis=1), 1.0, atol=1e-6):
        raise ValueError("probs must be a (tokens, experts) array of rows that sum to 1")
    N, E = P.shape
    chosen = np.argmax(P, axis=1)
    f = np.bincount(chosen, minlength=E).astype(float)
    mean_p = P.mean(axis=0)
    return float(E * np.sum(f * mean_p))
