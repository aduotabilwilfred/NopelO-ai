Implement `expectation_variance(values, probs)`, returning `(mean, variance)` of a discrete random variable.

    expectation_variance([1, 2, 3, 4, 5, 6], [1/6] * 6)   # (3.5, 2.9166...)

`values[k]` has probability `probs[k]`. The mean is the weighted sum of the values. The variance is the weighted sum of the squared distances from the mean.

## Constraints

- `values` and `probs` are 1-D, the same length, and not empty.
- `probs` must be non-negative and add up to 1 (within `1e-9`).
- Otherwise raise `ValueError`. Return a tuple of two plain floats.
