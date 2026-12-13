## Approach: keep the top few scores, softmax among them only

A router gives each token a score for every expert. Top-k gating keeps only the `k` highest, turns those into weights that add up to 1, and gives everyone else 0.

```
idx = np.argsort(-logits, axis=1, kind="stable")[:, :k]
top = np.take_along_axis(logits, idx, axis=1)
top = top - top.max(axis=1, keepdims=True)
weights = np.exp(top) / np.exp(top).sum(axis=1, keepdims=True)
np.put_along_axis(out, idx, weights, axis=1)
```

Sorting the negative logits puts the largest first, and the stable sort breaks ties towards the lower expert number.

## Check it on the example

The scores [2, 1, 0] with `k = 2` keep the first two. Their softmax is `e^2 / (e^2 + e^1)`, about 0.7311, and the remainder, 0.2689. The third expert gets 0. The row is [0.7311, 0.2689, 0].

## Stability

Subtracting the row maximum before exponentiating keeps huge logits from overflowing, without changing the weights.

## Details that are tested

Each row sums to 1. Raise `ValueError` unless `logits` is 2-D and `k` is an integer from 1 to the number of experts. With `k = 1` each token goes to one expert with weight 1.

## Common mistakes

Applying the softmax to all experts and then zeroing. Using an unstable `argsort`. Forgetting to write the weights back into a zero array.
