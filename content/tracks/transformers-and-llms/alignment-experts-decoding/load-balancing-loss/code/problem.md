Implement `load_balancing_loss(probs)`. `probs` has shape `(N, E)`: each row holds one token's router probabilities and sums to `1`.

- `f[i]` = the fraction of tokens whose largest probability is expert `i` (ties go to the lower index).
- `P[i]` = the mean probability of expert `i` over the tokens.
- Return `E * sum(f * P)` as a Python float.

    load_balancing_loss(np.array([[0.9, 0.1], [0.6, 0.4]]))    # 1.5

## Constraints

- Raise `ValueError` if `probs` is not a 2-D array with non-negative rows that sum to `1`.
