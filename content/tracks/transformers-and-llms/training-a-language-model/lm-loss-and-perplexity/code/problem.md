Implement `lm_loss(logits, tokens)`. `logits` has shape `(T, V)`: row `t` holds the model's scores for the token that follows position `t`. `tokens` has shape `(T,)`, the sentence as integer ids.

Score `logits[t]` against `tokens[t + 1]` for `t = 0 .. T - 2`. Return a pair `(loss, perplexity)`: the mean natural-log cross-entropy over those `T - 1` positions, and `exp(loss)`.

    logits = np.zeros((3, 4))
    lm_loss(logits, np.array([2, 0, 3]))    # (1.3863, 4.0)

## Constraints

- Use a numerically stable log-softmax. Huge logits such as 1000 must not give `nan` or `inf`.
- Raise `ValueError` if the shapes do not match, if `T < 2`, or if a token is not an integer in `[0, V)`.
- Do not change the inputs. Return plain floats.
