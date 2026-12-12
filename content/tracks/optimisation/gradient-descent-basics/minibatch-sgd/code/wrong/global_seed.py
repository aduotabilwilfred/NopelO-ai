import numpy as np


def make_batches(n, batch_size, seed=0):
    np.random.seed(seed)
    order = np.random.permutation(n)
    return [order[i:i + batch_size] for i in range(0, n, batch_size)]
