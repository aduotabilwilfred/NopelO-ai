import numpy as np


def self_attention(X, Wq, Wk, Wv):
    X = np.asarray(X, dtype=float)
    Q, K, V = X @ Wq, X @ Wk, X @ Wv
    S = Q @ K.T / np.sqrt(Q.shape[1])
    with np.errstate(all='ignore'):
        E = np.exp(S)
        W = E / E.sum(axis=1, keepdims=True)
    return W @ V, W
