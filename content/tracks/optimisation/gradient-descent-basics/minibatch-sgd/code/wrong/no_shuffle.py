import numpy as np


def make_batches(n, batch_size, seed=0):
    order = np.arange(n)
    return [order[i:i + batch_size] for i in range(0, n, batch_size)]
