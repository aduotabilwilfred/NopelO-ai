import numpy as np


import numpy as np


def group_mean(values, groups, n_groups):
    values = np.asarray(values, dtype=float)
    groups = np.asarray(groups)
    if values.ndim != 1 or groups.shape != values.shape or int(n_groups) != n_groups or n_groups < 1:
        raise ValueError("values and groups must be 1-D arrays of the same length, n_groups a positive integer")
    if groups.size and (not np.issubdtype(groups.dtype, np.integer) or groups.min() < 0 or groups.max() >= n_groups):
        raise ValueError("groups must be integers in [0, n_groups)")
    sums = np.bincount(groups, weights=values, minlength=int(n_groups))
    counts = np.bincount(groups, minlength=int(n_groups))
    return np.array([np.median(values[groups == k]) if counts[k] else 0.0 for k in range(int(n_groups))])
