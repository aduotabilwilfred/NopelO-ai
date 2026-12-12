import numpy as np


def cross_entropy(p, q):
    P = np.asarray(p, dtype=float)
    Q = np.asarray(q, dtype=float)
    used = P > 0
    if (Q[used] == 0).any():
        return float('inf')
    return float(-(P[used] * np.log2(Q[used])).sum())
