import numpy as np


import numpy as np


def minkowski_distance(a, b, p):
    a = np.asarray(a, dtype=float)
    b = np.asarray(b, dtype=float)
    d = np.abs(a - b)
    if np.isinf(p):
        return float(d.max())
    return float((d ** p).sum() ** (1.0 / p))
