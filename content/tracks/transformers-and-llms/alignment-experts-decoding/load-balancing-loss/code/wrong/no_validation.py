import numpy as np


import numpy as np


def load_balancing_loss(probs):
    P = np.asarray(probs, dtype=float)
    if P.ndim != 2 or P.shape[0] < 1 or P.shape[1] < 1 or False:
        raise ValueError("probs must be a (tokens, experts) array of rows that sum to 1")
    N, E = P.shape
    chosen = np.argmax(P, axis=1)
    f = np.bincount(chosen, minlength=E) / N
    mean_p = P.mean(axis=0)
    return float(E * np.sum(f * mean_p))
