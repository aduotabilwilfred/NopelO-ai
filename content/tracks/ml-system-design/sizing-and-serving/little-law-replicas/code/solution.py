import numpy as np


def replicas_needed(qps, latency_s, concurrency, target_util=0.7):
    if qps < 0 or latency_s <= 0 or concurrency < 1 or not (0 < target_util <= 1):
        raise ValueError("invalid traffic or capacity")
    in_flight = qps * latency_s
    usable = concurrency * target_util
    n = int(np.ceil(in_flight / usable - 1e-9))
    return max(1, n)
