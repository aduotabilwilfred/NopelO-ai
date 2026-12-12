Implement `rmsprop_step(x, g, s, lr=0.01, beta=0.9, eps=1e-8)`, one RMSProp update. Return `(new_x, new_s)`.

    s = beta * s + (1 - beta) * g**2
    x = x - lr * g / (sqrt(s) + eps)

Use the *new* `s` in the step.

    rmsprop_step(1.0, 2.0, 0.0)   # (0.96838..., 0.4)

## Constraints

- `x`, `g` and `s` are numbers or NumPy arrays of the same shape. Return arrays of that shape.
- Do not change the arrays that were passed in.
