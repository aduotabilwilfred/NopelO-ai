import numpy as np


def causal_attention(Q, K, V):
    Q = np.asarray(Q, dtype=float)
    K = np.asarray(K, dtype=float)
    V = np.asarray(V, dtype=float)
    if Q.ndim != 2 or K.shape != Q.shape or V.ndim != 2 or V.shape[0] != Q.shape[0]:
        raise ValueError("shapes do not fit together")
    S = Q @ K.T / np.sqrt(Q.shape[1])
    S = np.where(np.triu(np.ones(S.shape, dtype=bool), k=1), -np.inf, S)
    S = S - S.max(axis=1, keepdims=True)
    W = np.exp(S)
    W = W / W.sum(axis=1, keepdims=True)
    return W @ V
