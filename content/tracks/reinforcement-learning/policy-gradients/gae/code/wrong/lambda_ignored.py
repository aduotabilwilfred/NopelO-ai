import numpy as np


import numpy as np


def gae_advantages(rewards, values, last_value, gamma, lam):
    rewards = np.asarray(rewards, dtype=float)
    values = np.asarray(values, dtype=float)
    if rewards.ndim != 1 or rewards.size < 1 or values.shape != rewards.shape:
        raise ValueError("rewards and values must be 1-D arrays of the same non-zero length")
    if not 0.0 <= gamma <= 1.0 or not 0.0 <= lam <= 1.0:
        raise ValueError("gamma and lam must be in [0, 1]")
    T = rewards.size
    next_values = np.append(values[1:], last_value)
    deltas = rewards + gamma * next_values - values
    advantages = np.zeros(T)
    running = 0.0
    for t in reversed(range(T)):
        running = deltas[t] + gamma * running
        advantages[t] = running
    return advantages
