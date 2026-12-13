## Approach: momentum plus per-parameter step sizes, with a start-up correction

Adam keeps a running average of the gradient (`m`, the direction) and of its square (`v`, the size), then steps along `m` divided by the square root of `v`.

```
m = beta1 * m + (1 - beta1) * grad
v = beta2 * v + (1 - beta2) * grad ** 2
m_hat = m / (1 - beta1 ** t)
v_hat = v / (1 - beta2 ** t)
param = param - lr * m_hat / (np.sqrt(v_hat) + eps)
```

## Why the correction

`m` and `v` start at zero, so early on they are too small. Dividing by `1 - beta ** t` scales them back up, and the correction fades away as `t` grows.

## Check it on the example

With `param = 1`, `grad = 2`, zero `m` and `v`, `t = 1` and `lr = 0.1`: `m = 0.2` and `v = 0.004`. The corrected values are 2 and 4, so the step is `0.1 * 2 / 2 = 0.1` and the parameter becomes 0.9.

## What to return

Return the new parameter and the new `m` and `v`, uncorrected, since those are what the next step starts from. Return new arrays; never change the inputs.

## Details that are tested

All four arrays must have the same shape. `t` must be an integer of at least 1, because `1 - beta ** 0` is 0. Raise `ValueError` otherwise.

## Common mistakes

Carrying `m_hat` into the next step instead of `m`. Starting `t` at 0. Adding `eps` before the square root.
