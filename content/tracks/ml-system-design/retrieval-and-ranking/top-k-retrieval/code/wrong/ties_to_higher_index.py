import numpy as np


def top_k(scores, k):
    s = np.asarray(scores, dtype=float)
    if s.ndim != 1 or k < 0 or np.any(np.isnan(s)):
        raise ValueError("need a 1-D array without NaN and k >= 0")
    order = np.argsort(s, kind="stable")[::-1]
    return order[: int(k)].astype(int)
