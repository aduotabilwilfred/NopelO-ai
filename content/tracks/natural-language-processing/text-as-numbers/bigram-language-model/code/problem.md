Implement `bigram_probs(tokens, V, alpha=1.0)`. `tokens` is a 1-D integer array of word ids in `0 .. V - 1`.

Count how often each word follows each other word, `counts[a, b]` for every neighbouring pair `(tokens[i], tokens[i+1])`. Return the `(V, V)` matrix

`P[a, b] = (counts[a, b] + alpha) / (counts[a].sum() + alpha * V)`

If `alpha == 0` and a row has no counts at all, give that row the uniform distribution `1 / V`.

    bigram_probs(np.array([0, 1, 0, 1, 1]), 2)    # [[0.25, 0.75], [0.5, 0.5]]

## Constraints

- Raise `ValueError` if `tokens` is not a 1-D integer array, if an id is outside `[0, V)`, if `V < 1`, or if `alpha < 0`.
- Every row of the result must sum to `1`. Do not change the input.
