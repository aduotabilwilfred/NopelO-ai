import numpy as np


def binomial_pmf(k, n, p):
    import math
    return float(math.comb(n, k) * p ** k * (1 - p) ** (n - k))
