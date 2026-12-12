Implement `train_bigram(tokens, vocab_size, steps=200, lr=0.5)` with plain full-batch gradient descent.

1. Build the pairs `(x, y)` from neighbours: `x = tokens[:-1]`, `y = tokens[1:]`. Let `n` be the number of pairs.
2. Start with `W` as zeros of shape `(vocab_size, vocab_size)`.
3. Repeat `steps` times: for every pair take the stable softmax of `W[x]`, subtract 1 at the position of `y`, divide by `n`, and add the result to a gradient table row `x` (several pairs can share a row, so add them up). Then `W = W - lr * grad`.
4. Return `W`.

    W = train_bigram(np.array([0, 1, 0, 1, 0, 1]), 2, steps=100)
    W.argmax(axis=1)    # [1, 0]

## Constraints

- Raise `ValueError` for fewer than 2 tokens, tokens outside `[0, vocab_size)`, `vocab_size < 1`, `steps < 0` or `lr <= 0`.
- With `steps = 0` return zeros. Rows for tokens that are never the current token stay at zero.
- Do not change the inputs.
