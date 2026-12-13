## Approach: gradient descent on the next-token cross-entropy

A bigram model is a table `W`, where row `x` holds the scores for the token that follows `x`. Training adjusts the table so that the tokens which really did follow get more probability.

For every pair `(x, y)` take the softmax of `W[x]`, subtract 1 at position `y`, and divide by the number of pairs. That is the gradient of the average cross-entropy for that row. Several pairs share a row, so their contributions must be added up:

```
p = softmax(W[xs])
p[np.arange(n), ys] -= 1
grad = np.zeros_like(W)
np.add.at(grad, xs, p / n)
W = W - lr * grad
```

## Why add.at

An ordinary `grad[xs] += ...` handles repeated indices badly: it only applies one update per row. `np.add.at` applies every one, which is exactly what summing over shared rows needs.

## Check it on the example

The sequence 0, 1, 0, 1, 0, 1 always has 1 after 0 and 0 after 1. After training, row 0 puts the most weight on column 1, and row 1 on column 0, so `argmax` is [1, 0].

## Details that are tested

`steps = 0` returns zeros. Rows of tokens that are never the current token get no gradient, so they stay at zero. Raise `ValueError` for fewer than 2 tokens, ids outside `[0, vocab_size)`, `vocab_size < 1`, `steps < 0` or `lr <= 0`.

## Common mistakes

Forgetting the division by `n`. Using `grad[xs] = ...`, which keeps only the last pair for each row. Updating `W` inside the pair loop.
