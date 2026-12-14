import numpy as np


def ewma_alert(values, alpha, threshold):
    x = np.asarray(values, dtype=float)
    if x.ndim != 1 or x.size == 0 or not (0 < alpha <= 1) or threshold < 0:
        raise ValueError("need a non-empty 1-D series, 0 < alpha <= 1 and threshold >= 0")
    baseline = x[0]
    for t in range(1, x.size):
        if abs(x[t] - baseline) > threshold:
            return x.size - 1
        baseline = alpha * x[t] + (1 - alpha) * baseline
    return -1
