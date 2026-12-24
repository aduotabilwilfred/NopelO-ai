import numpy as np


def predict(logits):
    z = np.asarray(logits, dtype=float)
    z = z - z.max(axis=0, keepdims=True)
    e = np.exp(z)
    probs = e / e.sum(axis=0, keepdims=True)
    return probs, probs.argmax(axis=1)
