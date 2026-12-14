import numpy as np


def expected_calibration_error(probs, labels, bins=10):
    p = np.asarray(probs, dtype=float)
    y = np.asarray(labels, dtype=float)
    if (p.ndim != 1 or p.shape != y.shape or p.size == 0 or bins < 1
            or np.any(p < 0) or np.any(p > 1) or not np.all((y == 0) | (y == 1))):
        raise ValueError("need matching non-empty 1-D probabilities in [0, 1] and 0/1 labels")
    idx = np.minimum((p * bins).astype(int), int(bins) - 1)
    total = 0.0
    for b in range(int(bins)):
        m = idx == b
        if m.any():
            total += m.mean() * abs(p[m].mean() - y[m].mean())
    return float(total)
