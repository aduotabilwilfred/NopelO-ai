import numpy as np


def make_batches(n, batch_size, seed=0):
    order = np.random.default_rng(seed).permutation(n)
    return [order[i:i + batch_size] for i in range(0, n - n % batch_size, batch_size)]
