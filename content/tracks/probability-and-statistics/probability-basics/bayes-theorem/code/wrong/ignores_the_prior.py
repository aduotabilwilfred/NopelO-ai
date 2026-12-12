import numpy as np


def posterior(prior, sensitivity, false_positive):
    return float(sensitivity / (sensitivity + false_positive))
