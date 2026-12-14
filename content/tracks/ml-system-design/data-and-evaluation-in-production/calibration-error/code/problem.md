Implement `expected_calibration_error(probs, labels, bins=10)`.

- Split `[0, 1]` into `bins` equal-width bins. A probability goes to bin `floor(p * bins)`, and `p == 1.0` goes to the last bin.
- In each non-empty bin compute `abs(mean(probs) - mean(labels))` and weight it by the share of all samples in the bin.
- Return the weighted sum as a float.

    expected_calibration_error([.1, .2, .8, .9, .7], [0, 0, 1, 1, 0], 2)    # 0.14

## Constraints

- `probs` and `labels` are 1-D, equal length and non-empty. Every probability is in `[0, 1]` and every label is 0 or 1. `bins >= 1`. Raise `ValueError` otherwise.
