import numpy as np


def self_attention(X, Wq, Wk, Wv):
    X = np.asarray(X, dtype=float)
    Q, K, V = X @ Wk, X @ Wq, X @ Wv
    S = Q @ K.T / np.sqrt(Q.shape[1])
    E = np.exp(S - S.max(axis=1, keepdims=True))
    W = E / E.sum(axis=1, keepdims=True)
    return W @ V, W
