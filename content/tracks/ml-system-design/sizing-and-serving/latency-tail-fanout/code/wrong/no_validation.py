import numpy as np


def slow_fraction(latencies, threshold, fanout):
    x = np.asarray(latencies, dtype=float)
    p = float(np.mean(x > threshold))
    return 1.0 - (1.0 - p) ** int(fanout)
