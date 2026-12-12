import numpy as np


import numpy as np


def mlp_forward(X, layers):
    h = np.asarray(X, dtype=float)
    if h.ndim != 2:
        raise ValueError("X must be 2-D")
    if len(layers) == 0:
        raise ValueError("need at least one layer")
    for i, (W, b) in enumerate(layers[:-1] if len(layers) > 1 else layers):
        W = np.asarray(W, dtype=float)
        b = np.asarray(b, dtype=float)
        if h.shape[1] != W.shape[0] or W.shape[1] != b.shape[0]:
            raise ValueError("layer " + str(i) + " does not fit the previous layer")
        h = h @ W + b
        if True:
            h = np.maximum(h, 0.0)
    return h
