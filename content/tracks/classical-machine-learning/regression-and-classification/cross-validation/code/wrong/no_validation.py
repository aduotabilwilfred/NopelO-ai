import numpy as np


import numpy as np


def kfold_assign(n, k, seed=0):
    perm = np.random.default_rng(seed).permutation(n)
    folds = np.empty(n, dtype=int)
    folds[perm] = np.arange(n) % k
    return folds
