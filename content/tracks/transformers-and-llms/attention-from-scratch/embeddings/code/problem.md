Implement `embed(ids, E)`. `ids` is a list of token ids and `E` is the embedding matrix with one row per token. Return the matrix whose i-th row is the embedding of `ids[i]`.

    E = np.array([[1., 0.], [0., 1.], [2., 3.]])
    embed([2, 0], E)   # [[2., 3.], [1., 0.]]

## Constraints

- `E` must be 2-D. `ids` must be a 1-D sequence of integers, each in `0 .. len(E) - 1`. Negative ids are not allowed, even though NumPy would accept them. Otherwise raise `ValueError`.
- An empty `ids` gives an array of shape `(0, d)`.
- Return a new array: changing it must not change `E`.
