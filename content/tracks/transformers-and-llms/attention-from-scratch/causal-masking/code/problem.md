Implement `causal_attention(Q, K, V)`. `Q` and `K` have shape `(T, d)` and `V` has shape `(T, d_v)`. Compute the scaled scores `Q @ K.T / sqrt(d)`, set every score where the key comes after the query (`j > i`) to `-inf`, take the softmax along each row and return `weights @ V`.

    causal_attention(Q, K, V)[0]   # equals V[0]: token 0 can only see itself

## Constraints

- Return an array of shape `(T, d_v)`.
- The output for token `i` must not depend on tokens after `i`.
- Raise `ValueError` if the shapes do not fit together: `Q` and `K` need the same shape, and `V` needs `T` rows.
- Do not change the arrays that were passed in.
