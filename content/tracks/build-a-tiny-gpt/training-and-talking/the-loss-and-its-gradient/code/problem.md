Write `cross_entropy(logits, targets)` for logits of shape (B, T, V) and integer targets of shape (B, T). Return `(loss, dlogits)`:

- `loss`: a float, the mean of `-log softmax(logits)[target]` over all B × T positions.
- `dlogits`: shape (B, T, V), the gradient of that loss, `(softmax(logits) - one_hot) / (B * T)`.

## Constraints

- Finite for logits in the thousands, even when the right token has a tiny probability.
- Do not change `logits`.
