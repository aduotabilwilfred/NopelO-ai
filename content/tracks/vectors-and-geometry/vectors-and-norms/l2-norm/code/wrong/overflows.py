import numpy as np


def l2_norm(v):
    v = np.asarray(v, dtype=float)
    if v.ndim != 1:
        raise ValueError("v must be 1-D")
    return float(np.sqrt(np.sum(v * v)))
