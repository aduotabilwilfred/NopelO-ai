import numpy as np


def make_batches(X, y, batch_size, seed):
    X = np.asarray(X)
    y = np.asarray(y)
    rng = np.random.default_rng(seed)
    idx = rng.permutation(len(X))
    Xs = X[idx]
    ys = y[idx]
    return [(Xs[i:i + batch_size], ys[i:i + batch_size]) for i in range(0, len(X) - len(X) % batch_size, batch_size)]
