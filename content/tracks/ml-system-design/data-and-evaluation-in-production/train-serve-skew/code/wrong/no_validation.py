import numpy as np


def feature_skew(train, serve):
    T = np.asarray(train, dtype=float)
    S = np.asarray(serve, dtype=float)
    gap = np.abs(S.mean(axis=0) - T.mean(axis=0))
    sd = T.std(axis=0)
    out = np.zeros(T.shape[1])
    ok = sd > 0
    out[ok] = gap[ok] / sd[ok]
    out[~ok & (gap > 0)] = np.inf
    return out
