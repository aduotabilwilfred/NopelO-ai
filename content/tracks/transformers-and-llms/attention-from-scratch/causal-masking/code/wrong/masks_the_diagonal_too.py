import numpy as np


def causal_attention(Q, K, V):
    Q, K, V = (np.asarray(a, dtype=float) for a in (Q, K, V))
    S = Q @ K.T / np.sqrt(Q.shape[1])
    S = np.where(np.triu(np.ones(S.shape, dtype=bool), k=0), -np.inf, S)
    S[0, 0] = 0.0
    E = np.exp(S - S.max(axis=1, keepdims=True))
    return (E / E.sum(axis=1, keepdims=True)) @ V
