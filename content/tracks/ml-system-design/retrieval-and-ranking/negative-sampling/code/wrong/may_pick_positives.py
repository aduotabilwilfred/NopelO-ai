import numpy as np


def sample_negatives(n_items, positives, k, seed=0):
    pos = np.unique(np.asarray(positives, dtype=int))
    if n_items < 1 or k < 0 or (pos.size and (pos.min() < 0 or pos.max() >= n_items)):
        raise ValueError("invalid catalogue, positives or k")
    allowed = np.setdiff1d(np.arange(n_items), pos)
    if k > allowed.size:
        raise ValueError("not enough items to sample")
    rng = np.random.default_rng(seed)
    return rng.choice(n_items, size=int(k), replace=False).astype(int)
