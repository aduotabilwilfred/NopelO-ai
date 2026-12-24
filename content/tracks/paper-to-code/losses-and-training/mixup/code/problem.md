Two functions, one for the data and one for the loss.

`mixup_batch(X, labels, alpha, rng)` for inputs X of shape (N, ...) and integer labels of shape (N,):

- draw `lam = rng.beta(alpha, alpha)`, then `perm = rng.permutation(N)`, in that order
- return `(X_mix, labels, labels[perm], lam)`, where `X_mix = lam * X + (1 - lam) * X[perm]`

`mixup_loss(logits, y_a, y_b, lam)` returns the mean cross-entropy against the blended label `lam * onehot(y_a) + (1 - lam) * onehot(y_b)`, as a float.

## Constraints

- With `alpha = 0`, `lam` is 1 and nothing is mixed.
- X may have any number of dimensions. Do not change it.
- The loss must stay finite for logits in the thousands.
