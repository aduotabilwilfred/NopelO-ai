import numpy as np


import numpy as np


def one_hot(labels, n_classes):
    labels = np.asarray(labels)
    if labels.ndim != 1 or int(n_classes) != n_classes or n_classes < 1:
        raise ValueError("labels must be 1-D and n_classes a positive integer")
    if labels.size and (not np.issubdtype(labels.dtype, np.integer) or labels.min() < 0 or labels.max() >= n_classes):
        raise ValueError("labels must be integers in [0, n_classes)")
    out = np.zeros((labels.size, int(n_classes)))
    out[np.arange(labels.size), labels % max(int(n_classes) - 1, 1)] = 1.0
    return out
