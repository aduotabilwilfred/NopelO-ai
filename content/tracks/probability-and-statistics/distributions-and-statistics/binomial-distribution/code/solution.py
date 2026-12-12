import math
import numpy as np


def binomial_pmf(k, n, p):
    if not isinstance(n, (int, np.integer)) or n < 0:
        raise ValueError("n must be a non-negative integer")
    if not 0 <= p <= 1:
        raise ValueError("p must be between 0 and 1")
    ks = np.asarray(k)
    out = np.zeros(ks.shape, dtype=float)
    for idx, raw in np.ndenumerate(ks):
        if raw != int(raw) or raw < 0 or raw > n:
            continue
        j = int(raw)
        if p == 0:
            out[idx] = 1.0 if j == 0 else 0.0
        elif p == 1:
            out[idx] = 1.0 if j == n else 0.0
        else:
            log_pmf = (math.lgamma(n + 1) - math.lgamma(j + 1) - math.lgamma(n - j + 1)
                       + j * math.log(p) + (n - j) * math.log1p(-p))
            out[idx] = math.exp(log_pmf)
    return float(out) if ks.ndim == 0 else out
