import numpy as np


def _phi(x):
    x = np.asarray(x, dtype=float)
    return np.where(x > 0, x + 1, np.exp(np.minimum(x, 0)))


def linear_attention(Q, K, V):
    q, k, V = _phi(Q), _phi(K), np.asarray(V, dtype=float)
    S = np.repeat((k.T @ V)[None], len(k), 0)
    Z = np.repeat(k.sum(0)[None], len(k), 0)
    return np.einsum("td,tdm->tm", q, S) / (q * Z).sum(axis=1, keepdims=True)


def linear_attention_step(q, k, v, state=None):
    fq, fk = _phi(q), _phi(k)
    S, Z = state if state is not None else (0.0, 0.0)
    S, Z = S + np.outer(fk, v), Z + fk
    return fq @ S / (fq @ Z), (S, Z)
