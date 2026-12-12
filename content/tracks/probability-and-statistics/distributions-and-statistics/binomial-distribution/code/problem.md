Implement `binomial_pmf(k, n, p)`, the probability of exactly `k` successes in `n` tries with success probability `p`.

    binomial_pmf(2, 4, 0.5)   # 0.375
    binomial_pmf(0, 3, 0.2)   # 0.512

The formula is `C(n, k) * p**k * (1 - p)**(n - k)`. For large `n` the binomial coefficient and the powers overflow or underflow, so work with logarithms: `math.lgamma(m + 1)` is `log(m!)`.

## Constraints

- `k` is a whole number or an array of whole numbers. `n` is a non-negative integer and `p` is between 0 and 1.
- A `k` outside `0..n` has probability 0.
- Return a float for a scalar `k` and a float array of the same shape for an array.
- Raise `ValueError` if `n` is negative or not an integer, or if `p` is outside `[0, 1]`.
