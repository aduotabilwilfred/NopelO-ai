import numpy as np


def cross_entropy(p, q):
    P = np.asarray(p, dtype=float)
    Q = np.asarray(q, dtype=float)
    used = Q > 0
    with np.errstate(all='ignore'):
        return float(-(Q[used] * np.log(P[used])).sum())
