import numpy as np


def slow_fraction(latencies, threshold, fanout):
    x = np.asarray(latencies, dtype=float)
    if x.ndim != 1 or x.size == 0 or int(fanout) != fanout or fanout < 1:
        raise ValueError("need a non-empty 1-D array and an integer fanout >= 1")
    p = float(np.mean(x > threshold))
    return 1.0 - (1.0 - p) ** (int(fanout) - 1)
