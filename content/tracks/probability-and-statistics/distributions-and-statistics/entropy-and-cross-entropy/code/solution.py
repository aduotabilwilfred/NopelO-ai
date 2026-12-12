import numpy as np


def cross_entropy(p, q):
    P = np.asarray(p, dtype=float)
    Q = np.asarray(q, dtype=float)
    if P.ndim != 1 or P.size == 0 or P.shape != Q.shape:
        raise ValueError("p and q must be non-empty 1-D arrays of the same length")
    for A in (P, Q):
        if (A < 0).any() or abs(A.sum() - 1) > 1e-6:
            raise ValueError("p and q must be probabilities that add up to 1")
    used = P > 0
    if (Q[used] == 0).any():
        return float("inf")
    return float(-(P[used] * np.log(Q[used])).sum())
