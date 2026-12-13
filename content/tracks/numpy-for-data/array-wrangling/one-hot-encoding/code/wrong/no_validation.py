import numpy as np


import numpy as np


def one_hot(labels, n_classes):
    labels = np.asarray(labels)
    if labels.ndim != 1 or int(n_classes) != n_classes or n_classes < 1:
        raise ValueError("labels must be 1-D and n_classes a positive integer")
    out = np.zeros((labels.size, int(n_classes)))
    out[np.arange(labels.size), labels.astype(int)] = 1.0
    return out
