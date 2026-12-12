Implement `softmax_cross_entropy(logits, y)`. `logits` has shape `(n, c)` and `y` holds one integer class label in `0 .. c - 1` per example. Return `(loss, dlogits)`:

- `loss` is the **mean** over the batch of `-log(softmax(logits)[i, y[i]])`, as a float.
- `dlogits` has shape `(n, c)` and is the gradient of that loss: `(softmax - one_hot) / n`.

    softmax_cross_entropy(np.array([[0., 0.]]), np.array([0]))    # (0.6931..., [[-0.5, 0.5]])

## Constraints

- It must stay finite for huge logits such as `1000` (subtract the row maximum first, and work with log-probabilities).
- Raise `ValueError` if `logits` is not 2-D, `y` is not 1-D of the same length, or a label is not an integer from `0` to `c - 1`.
- Do not change the inputs.
