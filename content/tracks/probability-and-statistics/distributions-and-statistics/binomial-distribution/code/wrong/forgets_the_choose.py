import numpy as np


def binomial_pmf(k, n, p):
    return float(p ** k * (1 - p) ** (n - k))
