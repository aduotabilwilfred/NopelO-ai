import numpy as np


def sam_step(params, grad_fn, lr, rho):
    g = grad_fn(params)
    norm = np.sqrt(sum(float((v ** 2).sum()) for v in g.values()))
    scale = rho / norm if norm > 0 else 0.0
    worst = {k: params[k] + rho * g[k] / (np.linalg.norm(g[k]) + 1e-12) for k in params}
    g_worst = grad_fn(worst)
    return {k: params[k] - lr * g_worst[k] for k in params}
