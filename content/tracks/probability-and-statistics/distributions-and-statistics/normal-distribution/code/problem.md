Implement `normal_pdf(x, mu=0.0, sigma=1.0)`, the height of the normal curve at `x`.

    normal_pdf(0)               # 0.3989...
    normal_pdf(2, mu=2, sigma=3)   # 0.1329...

The formula is `exp(-0.5 * z**2) / (sigma * sqrt(2 * pi))` with `z = (x - mu) / sigma`.

## Constraints

- `x` is a number or a NumPy array. The result has the same shape as `x`.
- Raise `ValueError` if `sigma` is not positive.
