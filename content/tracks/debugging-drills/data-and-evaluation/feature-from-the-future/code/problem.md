`trailing_mean(series, window)` builds a feature for forecasting: `out[t]` is the mean of the (up to) `window` values immediately **before** index `t`, that is `series[max(0, t - window):t]`. Values at `t` and later must never be used.

- `out[0]` has no past, so it is `0.0`.
- Return an array of the same length as `series`.

The version below includes the current value in each window. Fix it.
