Implement `slow_fraction(latencies, threshold, fanout)`.

- `p` is the fraction of `latencies` that are strictly greater than `threshold`.
- A request calls `fanout` backends and waits for all of them. Return the probability that at least one call is slow: `1 - (1 - p) ** fanout`.

    slow_fraction([10, 12, 11, 200, 13, 12, 11, 10, 14, 300], 100, 5)    # 0.67232

## Constraints

- `latencies` must be a non-empty 1-D array and `fanout` an integer of at least 1. Raise `ValueError` otherwise.
