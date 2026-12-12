import numpy as np


def self_attention(X, Wq, Wk, Wv):
    X = np.asarray(X, dtype=float)
    Q, K, V = X @ Wq, X @ Wk, X @ Wv
    W = Q @ K.T / np.sqrt(Q.shape[1])
    return W @ V, W
