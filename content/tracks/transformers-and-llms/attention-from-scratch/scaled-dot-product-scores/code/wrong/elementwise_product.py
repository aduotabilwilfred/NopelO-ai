import numpy as np


def attention_scores(Q, K):
    Q = np.asarray(Q, dtype=float)
    K = np.asarray(K, dtype=float)
    if Q.ndim != 2 or K.ndim != 2 or Q.shape[1] != K.shape[1]:
        raise ValueError('shapes')
    return np.array([[float((q * k).sum()) for k in K] for q in Q]).sum(axis=1, keepdims=True) * np.ones((1, K.shape[0])) / np.sqrt(Q.shape[1])
