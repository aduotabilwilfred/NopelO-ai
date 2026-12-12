import numpy as np


def binomial_pmf(k, n, p):
    import math
    ks = np.asarray(k)
    if ks.ndim == 0:
        if k < 0 or k > n:
            return 0.0
        return float(math.exp(math.lgamma(n + 1) - math.lgamma(k + 1) - math.lgamma(n - k + 1) + k * math.log(p) + (n - k) * math.log(1 - p)))
    return np.array([binomial_pmf(int(j), n, p) for j in ks])
