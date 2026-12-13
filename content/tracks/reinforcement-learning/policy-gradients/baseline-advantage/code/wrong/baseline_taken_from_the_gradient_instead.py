import numpy as np


import numpy as np


def baseline_gradient(theta, actions, returns, baseline):
    theta = np.asarray(theta, dtype=float)
    actions = np.asarray(actions)
    returns = np.asarray(returns, dtype=float)
    baseline = np.asarray(baseline, dtype=float)
    if theta.ndim != 1 or theta.size < 1 or actions.ndim != 1 or actions.size < 1 or returns.shape != actions.shape:
        raise ValueError("theta must be 1-D; actions and returns 1-D of the same non-zero length")
    if baseline.ndim > 1 or (baseline.ndim == 1 and baseline.shape != actions.shape):
        raise ValueError("baseline must be a scalar or have one entry per step")
    if not np.issubdtype(actions.dtype, np.integer) or actions.min() < 0 or actions.max() >= theta.size:
        raise ValueError("actions must be integers in [0, len(theta))")
    z = theta - theta.max()
    p = np.exp(z)
    p = p / p.sum()
    T = actions.size
    onehot = np.zeros((T, theta.size))
    onehot[np.arange(T), actions] = 1.0
    advantage = returns - baseline
    return (returns[:, None] * (onehot - p) - baseline).mean(axis=0)
