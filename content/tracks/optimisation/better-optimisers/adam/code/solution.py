import numpy as np


def adam_step(x, g, m, v, t, lr=0.001, beta1=0.9, beta2=0.999, eps=1e-8):
    if t < 1:
        raise ValueError("t counts steps from 1")
    x, g, m, v = (np.asarray(a, dtype=float) for a in (x, g, m, v))
    new_m = beta1 * m + (1 - beta1) * g
    new_v = beta2 * v + (1 - beta2) * g * g
    m_hat = new_m / (1 - beta1 ** t)
    v_hat = new_v / (1 - beta2 ** t)
    new_x = x - lr * m_hat / (np.sqrt(v_hat) + eps)
    return new_x, new_m, new_v
