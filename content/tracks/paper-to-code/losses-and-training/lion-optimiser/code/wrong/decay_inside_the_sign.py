import numpy as np


def lion_step(w, g, m, lr, beta1=0.9, beta2=0.99, weight_decay=0.0):
    w, g, m = (np.asarray(a, dtype=float) for a in (w, g, m))
    u = np.sign(beta1 * m + (1 - beta1) * g)
    m_new = beta2 * m + (1 - beta2) * g
    return w - lr * np.sign(beta1 * m + (1 - beta1) * g + weight_decay * w), m_new
