import numpy as np


def cross_entropy(p, q):
    P = np.asarray(p, dtype=float)
    Q = np.asarray(q, dtype=float)
    with np.errstate(all='ignore'):
        return float(-(P * np.log(Q)).sum())
