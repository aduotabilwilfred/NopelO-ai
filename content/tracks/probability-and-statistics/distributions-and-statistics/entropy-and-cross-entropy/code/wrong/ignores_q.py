import numpy as np


def cross_entropy(p, q):
    P = np.asarray(p, dtype=float)
    used = P > 0
    return float(-(P[used] * np.log(P[used])).sum())
