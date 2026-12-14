import numpy as np


def ewma_alert(values, alpha, threshold):
    x = np.asarray(values, dtype=float)
    baseline = x[0]
    for t in range(1, x.size):
        if abs(x[t] - baseline) > threshold:
            return t
        baseline = alpha * x[t] + (1 - alpha) * baseline
    return -1
