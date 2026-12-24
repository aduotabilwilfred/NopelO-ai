def adamw_step(params, grads, state, lr, beta1=0.9, beta2=0.99, eps=1e-8, weight_decay=0.01):
    """One AdamW update of every array in params, in place. state carries t, m and v between calls."""
    # your code here


def train(params, cfg, data, steps, batch_size, lr, rng):
    """Train in place and return the loss of every step."""
    # your code here
