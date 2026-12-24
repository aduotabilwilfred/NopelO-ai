Write two functions.

`adamw_step(params, grads, state, lr, beta1=0.9, beta2=0.99, eps=1e-8, weight_decay=0.01)` updates `params` in place (the dictionary entries) and returns nothing. `state` starts as `{}`; keep the step count and running averages in it between calls. For each name, with t counting from 1:

- `m = beta1 * m + (1 - beta1) * g` and `v = beta2 * v + (1 - beta2) * g**2`
- `mhat = m / (1 - beta1**t)` and `vhat = v / (1 - beta2**t)`
- `p = p - lr * (mhat / (sqrt(vhat) + eps) + decay * p)`, where `decay` is `weight_decay` for 2-D arrays and 0 for the rest

`train(params, cfg, data, steps, batch_size, lr, rng)` runs `steps` updates on batches from `get_batch` and returns the list of losses, one for each step, measured before that step's update. It changes `params` in place.

## Constraints

- t counts optimiser steps, not arrays.
- Two calls with different `state` dictionaries must not affect each other.
