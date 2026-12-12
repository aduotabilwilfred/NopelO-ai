import numpy as np


import numpy as np


def lm_loss(logits, tokens):
    logits = np.asarray(logits, dtype=float)
    tokens = np.asarray(tokens)
    z = logits[:-1]
    targets = tokens[1:]
    z = z - z.max(axis=1, keepdims=True)
    log_probs = z - np.log(np.exp(z).sum(axis=1, keepdims=True))
    loss = float(-log_probs[np.arange(len(targets)), targets].mean())
    return loss, float(np.exp(loss))
