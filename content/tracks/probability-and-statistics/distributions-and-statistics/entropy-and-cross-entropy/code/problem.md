Implement `cross_entropy(p, q)`, the cross-entropy of belief `q` against reality `p`, using natural logs.

    cross_entropy([0.5, 0.5], [0.5, 0.5])   # 0.6931...  (this is the entropy of p)
    cross_entropy([1, 0], [0.8, 0.2])       # 0.2231...  (= -ln 0.8)

The formula is `-sum(p * log(q))`, with two rules:

- Where `p` is 0 the term is 0, even if `q` is 0 too (`0 * log 0` counts as 0).
- If `q` is 0 where `p` is positive, the answer is infinite: return `float("inf")`.

## Constraints

- `p` and `q` are 1-D, non-empty and the same length. Each must be non-negative and add up to 1 (within `1e-6`). Otherwise raise `ValueError`.
- Return a plain `float`.
