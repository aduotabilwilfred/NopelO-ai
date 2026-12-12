import numpy as np


import numpy as np


def adam_step(param, grad, m, v, t, lr=0.001, beta1=0.9, beta2=0.999, eps=1e-8):
    param = np.asarray(param, dtype=float)
    grad = np.asarray(grad, dtype=float)
    m = np.asarray(m, dtype=float)
    v = np.asarray(v, dtype=float)
    if not (param.shape == grad.shape == m.shape == v.shape):
        raise ValueError("param, grad, m and v must have the same shape")
    if int(t) != t or t < 1:
        raise ValueError("t must be an integer of at least 1")
    m_new = beta1 * m + (1.0 - beta1) * grad
    v_new = beta2 * v + (1.0 - beta2) * grad ** 2
    m_hat = m_new / (1.0 - beta1 ** (t - 1) + 1e-12)
    v_hat = v_new / (1.0 - beta2 ** (t - 1) + 1e-12)
    return param - lr * m_hat / (np.sqrt(v_hat) + eps), m_new, v_new
