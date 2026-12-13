## Approach: momentum plus per-parameter step sizes, with a warm-up correction

Adam keeps two running averages of the gradient: `m`, the average gradient (a direction, like momentum), and `v`, the average squared gradient (a size). It steps in the direction of `m`, divided by the square root of `v`, so parameters with big, noisy gradients take smaller steps.

```
new_m = beta1 * m + (1 - beta1) * g
new_v = beta2 * v + (1 - beta2) * g * g
m_hat = new_m / (1 - beta1 ** t)
v_hat = new_v / (1 - beta2 ** t)
new_x = x - lr * m_hat / (np.sqrt(v_hat) + eps)
```

## Why the correction

`m` and `v` start at zero, so early on they are biased towards zero. Dividing by `1 - beta ** t` undoes that bias. With `t = 1`, the divisor is small, which scales the first averages back up to the size of the gradient.

## Check it on the example

With x = 1, g = 2, m = v = 0, t = 1 and lr = 0.1: `m` becomes 0.2 and `v` becomes 0.004. The corrected values are `m_hat = 2` and `v_hat = 4`, so the step is 0.1 * 2 / 2 = 0.1, and x becomes 0.9.

## Details that are tested

`t` counts from 1, so raise `ValueError` for anything smaller, since `1 - beta ** 0` would be a division by zero. Return the new `m` and `v` as well, uncorrected, because those are what you carry to the next step. Do not change the input arrays.

## Common mistakes

Carrying `m_hat` forward instead of `m`. Starting `t` at 0. Putting `eps` inside the square root instead of after it.
