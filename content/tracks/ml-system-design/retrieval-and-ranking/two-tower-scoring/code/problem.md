Implement `in_batch_softmax_loss(U, V, temperature=1.0)`.

- `U` and `V` both have shape `(B, d)`. Row `i` of `U` matches row `i` of `V`.
- `logits = U @ V.T / temperature` has shape `(B, B)`.
- For each row, take the softmax over the columns and the log-probability of the diagonal entry.
- Return the mean of the negative log-probabilities, as a float.

    in_batch_softmax_loss(np.eye(2), np.eye(2))    # 0.3132616875

## Constraints

- Must not overflow for large logits. `temperature > 0`. `U` and `V` must be 2-D with the same shape. Raise `ValueError` otherwise.
