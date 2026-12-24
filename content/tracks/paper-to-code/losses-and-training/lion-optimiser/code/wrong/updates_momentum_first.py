import numpy as np


def lion_step(w, g, m, lr, beta1=0.9, beta2=0.99, weight_decay=0.0):
    w, g, m = (np.asarray(a, dtype=float) for a in (w, g, m))
    u = np.sign(beta2 * m + (1 - beta2) * g)
    m_new = beta2 * m + (1 - beta2) * g
    return w - lr * (u + weight_decay * w), m_new
