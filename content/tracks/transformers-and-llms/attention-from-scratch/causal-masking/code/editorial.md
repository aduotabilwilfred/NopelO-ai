## Approach: hide the future before the softmax

A language model predicts the next token, so token `i` must not look at tokens after it. Compute the usual attention scores, then set every score above the diagonal to minus infinity. After the softmax those entries become exactly 0:

```
S = Q @ K.T / np.sqrt(d)
S = np.where(np.triu(np.ones(S.shape, dtype=bool), k=1), -np.inf, S)
S = S - S.max(axis=1, keepdims=True)
W = np.exp(S) / np.exp(S).sum(axis=1, keepdims=True)
return W @ V
```

`np.triu(..., k=1)` marks the positions strictly above the diagonal, where the key comes after the query.

## Check it on the first token

Row 0 can only see itself. Every other score in that row is minus infinity, so its weight is 0 and its own weight is 1. The output for token 0 is exactly `V[0]`.

## Why -inf and not zero

A score of 0 still gets a share of the softmax. Only minus infinity leads to a weight of exactly 0, so the future truly cannot leak in.

## No leakage

The output for token `i` depends only on tokens up to `i`. If you changed a later token, the earlier outputs would not change at all.

## Details that are tested

`Q` and `K` must have the same shape and `V` must have `T` rows. Raise `ValueError` otherwise. The result has shape `(T, d_v)`. Do not change the inputs.

## Common mistakes

Masking after the softmax, so rows no longer sum to 1. Masking the diagonal as well. Using `k=0`, which hides the token from itself.
