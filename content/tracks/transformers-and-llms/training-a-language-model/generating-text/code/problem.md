Implement `generate(W, start, n, temperature=1.0, seed=0)`. `W` is a square table of next-token scores, where row `t` holds the scores for the token that follows `t`.

Create **one** generator, `rng = np.random.default_rng(seed)`. Start with `current = start`. Repeat `n` times: take the stable softmax of `W[current] / temperature`, draw the next token with `int(rng.choice(len(p), p=p))`, store it and make it the new `current`.

Return the `n` generated tokens as an integer array. The start token is not part of the output.

    W = np.array([[0.0, 9.0], [9.0, 0.0]])
    generate(W, 0, 4)    # [1, 0, 1, 0]

## Constraints

- Raise `ValueError` if `W` is not square, if `start` is not a valid token, if `n < 0` or if `temperature <= 0`. `n = 0` returns an empty array.
- The same inputs must give the same output. Do not use the global random state.
