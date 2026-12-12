import numpy as np


import numpy as np


def discounted_returns(rewards, gamma):
    rewards = np.asarray(rewards, dtype=float)
    if rewards.ndim != 1:
        raise ValueError("rewards must be a 1-D array")
    if not (0.0 <= gamma <= 1.0):
        raise ValueError("gamma must be in [0, 1]")
    out = np.zeros_like(rewards)
    running = 0.0
    rewards = rewards.copy()
    if len(rewards) > 0:
        rewards[-1] = 0.0
    for t in range(len(rewards) - 1, -1, -1):
        running = rewards[t] + gamma * running
        out[t] = running
    return out
