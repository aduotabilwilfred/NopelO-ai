import numpy as np


def replicas_needed(qps, latency_s, concurrency, target_util=0.7):
    in_flight = qps * latency_s
    usable = concurrency * target_util
    n = int(np.ceil(in_flight / usable - 1e-9))
    return max(1, n)
