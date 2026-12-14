import numpy as np


def expected_calibration_error(probs, labels, bins=10):
    p = np.asarray(probs, dtype=float)
    y = np.asarray(labels, dtype=float)
    idx = np.minimum((p * bins).astype(int), int(bins) - 1)
    total = 0.0
    for b in range(int(bins)):
        m = idx == b
        if m.any():
            total += m.mean() * abs(p[m].mean() - y[m].mean())
    return float(total)
