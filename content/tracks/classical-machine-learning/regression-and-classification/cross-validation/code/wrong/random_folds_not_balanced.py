import numpy as np


import numpy as np


def kfold_assign(n, k, seed=0):
    if not isinstance(n, (int, np.integer)) or not isinstance(k, (int, np.integer)) or k < 2 or k > n:
        raise ValueError("need integer n and 2 <= k <= n")
    perm = np.random.default_rng(seed).permutation(n)
    folds = np.empty(n, dtype=int)
    folds[:] = np.random.default_rng(seed).integers(0, k, size=n)
    return folds
