## Approach: count the ways, then multiply the probabilities

The chance of exactly `k` successes in `n` tries is the number of ways to choose which tries succeed, times the chance of any one such pattern:

```
C(n, k) * p**k * (1 - p)**(n - k)
```

For 2 successes in 4 fair tries, `C(4, 2)` is 6, and each pattern has probability 0.5⁴ = 0.0625, so the answer is 0.375. For zero successes in 3 tries at p = 0.2, it is 0.8³ = 0.512.

## Why logarithms

For large `n`, `C(n, k)` is astronomically large while `p**k` is vanishingly small. Each can overflow or underflow even when their product is a sensible number. Add the logarithms instead and exponentiate once at the end:

```
log_pmf = lgamma(n+1) - lgamma(k+1) - lgamma(n-k+1) + k*log(p) + (n-k)*log1p(-p)
```

`lgamma(m + 1)` is `log(m!)`, and `log1p(-p)` is an accurate `log(1 - p)` for small `p`.

## Edge cases

If `p` is exactly 0, every try fails, so only `k = 0` has probability 1. If `p` is 1, only `k = n` does. Handle these first, because `log(0)` is undefined. A `k` outside 0 to `n`, or not a whole number, has probability 0. Raise `ValueError` for a negative or non-integer `n`, or `p` outside [0, 1].

## Scalar and array input

A scalar `k` gives a float and an array gives an array of the same shape, so loop over the elements and rebuild the shape.

## Common mistakes

Computing factorials directly and overflowing. Forgetting the `C(n, k)` factor. Taking `log(1 - p)` for tiny `p`, which loses precision.
