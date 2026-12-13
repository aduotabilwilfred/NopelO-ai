## Approach: forward, backward by hand, update everything together

The network is `h = tanh(X @ W1 + b1)` then `prediction = h @ W2 + b2`, with loss `mean((prediction - y) ** 2)`. Each step has three parts.

Forward pass and error:

```
h = np.tanh(X @ W1 + b1)
err = h @ W2 + b2 - y
```

Backward pass, from the loss back to each parameter:

```
dpred = 2 * err / n
dW2 = h.T @ dpred
db2 = dpred.sum()
dz1 = np.outer(dpred, W2) * (1 - h ** 2)
dW1 = X.T @ dz1
db1 = dz1.sum(axis=0)
```

The `(1 - h ** 2)` is the slope of `tanh`. The `outer` spreads each example's error across the hidden units according to `W2`.

## Update after all gradients

Compute every gradient from the current parameters first, and only then subtract `lr * grad` from each. If you updated `W2` before computing `dz1`, the hidden-layer gradient would use a changed weight and be wrong.

## The loss list

`losses` has `steps + 1` values: the loss before any step, then the loss after each one. Record the loss at the start of each step, and add one final loss after the last update. With `steps = 0` it holds one value and the parameters are unchanged.

## Details that are tested

Copy the parameters with `np.array(p, dtype=float)` so the caller's arrays are never changed. Raise `ValueError` for mismatched shapes, `lr <= 0` or `steps < 0`. The loss should go down over the steps for a reasonable `lr`.

## Common mistakes

Forgetting the `2/n` factor. Leaving out the `tanh` slope. Updating parameters one at a time as you go.
