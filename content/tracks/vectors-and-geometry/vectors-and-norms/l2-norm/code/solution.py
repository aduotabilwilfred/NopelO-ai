import numpy as np


def l2_norm(v):
    v = np.asarray(v, dtype=float)
    if v.ndim != 1:
        raise ValueError("v must be a 1-D vector")
    if v.size == 0:
        return 0.0
    # Divide by the largest entry first so the squares cannot overflow, then scale back.
    scale = np.max(np.abs(v))
    if scale == 0:
        return 0.0
    return float(scale * np.sqrt(np.sum((v / scale) ** 2)))
