Implement `ewma_alert(values, alpha, threshold)`.

- The baseline starts as `values[0]`.
- For `t = 1, 2, ...`: if `abs(values[t] - baseline) > threshold`, return `t`. Otherwise update `baseline = alpha * values[t] + (1 - alpha) * baseline`.
- Return `-1` if no value ever triggers an alert.

    ewma_alert([10, 10, 11, 10, 15], 0.5, 3)    # 4

## Constraints

- `values` is a non-empty 1-D array, `0 < alpha <= 1` and `threshold >= 0`. Raise `ValueError` otherwise.
- The comparison is strict: a gap exactly equal to the threshold is not an alert.
