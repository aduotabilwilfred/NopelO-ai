import numpy as np


def posterior(prior, sensitivity, false_positive):
    num = prior * sensitivity
    den = num + (1 - prior) * false_positive
    if den == 0:
        raise ValueError('zero')
    return float(num / den)
