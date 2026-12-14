import numpy as np


def feature_skew(train, serve):
    T = np.asarray(train, dtype=float)
    S = np.asarray(serve, dtype=float)
    if T.ndim != 2 or S.ndim != 2 or T.shape[1] != S.shape[1] or T.shape[0] < 1 or S.shape[0] < 1:
        raise ValueError("need two 2-D arrays with the same columns and at least one row")
    gap = np.abs(S.mean(axis=0) - T.mean(axis=0))
    sd = T.std(axis=0, ddof=1) if T.shape[0] > 1 else T.std(axis=0)
    out = np.zeros(T.shape[1])
    ok = sd > 0
    out[ok] = gap[ok] / sd[ok]
    out[~ok & (gap > 0)] = np.inf
    return out
