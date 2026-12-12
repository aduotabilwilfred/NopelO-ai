Implement `sample_next(logits, temperature=1.0, top_k=0, top_p=1.0, seed=0)`, which returns the id of the next token.

1. `p = softmax(logits / temperature)`.
2. Order the tokens from most to least likely (ties: the lower id first, so use a stable sort).
3. Keep the first `top_k` tokens (`top_k = 0` means no limit). Then, going down the order, stop as soon as the running total of probability reaches `top_p`: keep every token up to and including the one that reaches it. Always keep at least one token.
4. Set the other probabilities to 0 and renormalise so the rest add up to 1.
5. Draw with `rng = np.random.default_rng(seed)` and `int(rng.choice(len(p), p=q))`.

    logits = np.log([0.5, 0.3, 0.15, 0.05])
    sample_next(logits, top_k=1)    # 0, whatever the seed

## Constraints

- `logits` is a non-empty 1-D array. Raise `ValueError` if it is not, if `temperature <= 0`, if `top_k < 0`, or if `top_p` is not in `(0, 1]`.
- The same inputs always give the same token. Return a plain `int`.
