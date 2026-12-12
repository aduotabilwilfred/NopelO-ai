import numpy as np


def self_attention(X, Wq, Wk, Wv):
    X = np.asarray(X, dtype=float)
    Wq, Wk, Wv = (np.asarray(a, dtype=float) for a in (Wq, Wk, Wv))
    if X.ndim != 2 or Wq.ndim != 2 or Wk.ndim != 2 or Wv.ndim != 2:
        raise ValueError("all inputs must be 2-D")
    if not (Wq.shape[0] == Wk.shape[0] == Wv.shape[0] == X.shape[1]) or Wq.shape[1] != Wk.shape[1]:
        raise ValueError("shapes do not fit together")
    Q, K, V = X @ Wq, X @ Wk, X @ Wv
    S = Q @ K.T / np.sqrt(Q.shape[1])
    S = S - S.max(axis=1, keepdims=True)
    W = np.exp(S)
    W = W / W.sum(axis=1, keepdims=True)
    return W @ V, W
