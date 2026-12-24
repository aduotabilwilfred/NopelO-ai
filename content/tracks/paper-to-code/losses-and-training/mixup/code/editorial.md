## The whole method is one line

```
X_mix = lam * X + (1 - lam) * X[perm]
```

`X[perm]` indexes the first axis only, so it works for tables and images alike.

## Blending the loss instead of the label

Cross-entropy is linear in the target: H(λa + (1 − λ)b, q) = λH(a, q) + (1 − λ)H(b, q). So two lookups in the log-probabilities replace building soft one-hot rows.
