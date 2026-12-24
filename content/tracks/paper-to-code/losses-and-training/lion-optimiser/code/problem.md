Implement one update.

    lion_step(w, g, m, lr, beta1=0.9, beta2=0.99, weight_decay=0.0)

    u     = sign(beta1 * m + (1 - beta1) * g)
    m_new = beta2 * m + (1 - beta2) * g
    w_new = w - lr * (u + weight_decay * w)

Return `(w_new, m_new)`.

## Constraints

- `sign(0)` is 0.
- Do not change `w`, `g` or `m` in place.
