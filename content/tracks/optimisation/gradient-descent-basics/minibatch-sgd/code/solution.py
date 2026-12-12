import numpy as np


def make_batches(n, batch_size, seed=0):
    if n <= 0 or batch_size <= 0:
        raise ValueError("n and batch_size must be positive")
    order = np.random.default_rng(seed).permutation(n)
    return [order[i:i + batch_size] for i in range(0, n, batch_size)]
