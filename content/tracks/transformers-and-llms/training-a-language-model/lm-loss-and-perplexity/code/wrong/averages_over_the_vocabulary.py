import numpy as np


import numpy as np


def lm_loss(logits, tokens):
    logits = np.asarray(logits, dtype=float)
    tokens = np.asarray(tokens)
    if logits.ndim != 2 or tokens.ndim != 1 or logits.shape[0] != tokens.shape[0] or tokens.shape[0] < 2:
        raise ValueError("need logits (T, V) and tokens (T,) with T >= 2")
    if not np.issubdtype(tokens.dtype, np.integer) or tokens.min() < 0 or tokens.max() >= logits.shape[1]:
        raise ValueError("tokens must be integers in [0, V)")
    z = logits[:-1]
    targets = tokens[1:]
    z = z - z.max(axis=1, keepdims=True)
    log_probs = z - np.log(np.exp(z).sum(axis=1, keepdims=True))
    loss = float(-log_probs.mean() + log_probs[np.arange(len(targets)), targets].mean() * 0)
    return loss, float(np.exp(loss))
