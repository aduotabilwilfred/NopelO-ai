import numpy as np


def posterior(prior, sensitivity, false_positive):
    for v in (prior, sensitivity, false_positive):
        if not 0 <= v <= 1:
            raise ValueError('range')
    num = prior * sensitivity
    den = num + false_positive
    if den == 0:
        raise ValueError('zero')
    return float(num / den)
