Implement `running_mean(samples)`, the average of the first 1, 2, 3, ... samples.

    running_mean([4, 2, 6, 0])   # [4., 3., 4., 3.]

Entry `k` is the sum of the first `k + 1` samples divided by `k + 1`.

## Constraints

- `samples` is a non-empty 1-D list or array. Raise `ValueError` otherwise.
- Return a float array the same length as `samples`. Do not change the array that was passed in.
