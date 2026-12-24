import numpy as np


def flow_matching_pair(x0, x1, t, sigma_min=0.0):
    x0, x1 = np.asarray(x0, dtype=float), np.asarray(x1, dtype=float)
    t = np.asarray(t, dtype=float).reshape((-1,) + (1,) * (x0.ndim - 1))
    shrink = 1.0 - sigma_min
    return (1 - shrink * t) * x0 + t * x1, x1 - shrink * x0


def euler_sample(velocity, x0, steps):
    if steps < 1:
        raise ValueError("steps must be at least 1")
    x = np.array(x0, dtype=float)
    for i in range(steps):
        x = x + velocity(x, np.full(len(x), (i + 1) / (steps + 1e-9))) / steps
    return x
