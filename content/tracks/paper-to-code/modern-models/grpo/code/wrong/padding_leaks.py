import numpy as np


def group_advantages(rewards):
    r = np.asarray(rewards, dtype=float)
    if np.ptp(r) == 0:
        return np.zeros_like(r)
    return (r - r.mean()) / r.std()


def grpo_loss(logp, logp_old, logp_ref, rewards, mask, eps=0.2, beta=0.04):
    real = np.asarray(mask) == 1
    logp, logp_old, logp_ref = (np.asarray(a, dtype=float) for a in (logp, logp_old, logp_ref))
    A = group_advantages(rewards)[:, None]
    rho = np.exp(logp - logp_old)
    surrogate = np.minimum(rho * A, np.clip(rho, 1 - eps, 1 + eps) * A)
    log_x = logp_ref - logp
    kl = np.exp(log_x) - log_x - 1
    j = (surrogate - beta * kl) * real
    return float(-(j.sum(axis=1) / real.sum(axis=1)).mean())
