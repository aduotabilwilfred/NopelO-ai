import numpy as np


def predict(logits):
    z = np.asarray(logits, dtype=float)
    e = np.exp(z)
    probs = e / e.sum(axis=1, keepdims=True)
    return probs, probs.argmax(axis=1)
