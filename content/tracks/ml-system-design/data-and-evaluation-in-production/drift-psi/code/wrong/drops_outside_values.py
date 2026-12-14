import numpy as np


def psi(expected, actual, bins=10):
    e_s = np.asarray(expected, dtype=float)
    a_s = np.asarray(actual, dtype=float)
    if e_s.ndim != 1 or a_s.ndim != 1 or e_s.size == 0 or a_s.size == 0 or bins < 2:
        raise ValueError("need two non-empty 1-D samples and bins >= 2")
    inner = np.unique(np.quantile(e_s, np.linspace(0, 1, int(bins) + 1))[1:-1])
    e_idx = np.searchsorted(inner, e_s, side="right")
    a_idx = np.clip(np.searchsorted(inner, a_s, side="right"), 0, k - 1)
    a_idx = a_idx[(a_s >= e_s.min()) & (a_s <= e_s.max())]
    k = inner.size + 1
    e = np.bincount(e_idx, minlength=k) / e_s.size
    a = np.bincount(a_idx, minlength=k) / a_s.size
    e = np.maximum(e, 1e-4)
    a = np.maximum(a, 1e-4)
    return float(np.sum((a - e) * np.log(a / e)))
