Implement `positional_encoding(T, d)`, the sinusoidal position table of shape `(T, d)`.

For position `pos` and dimension pair `i` (with `i = 0 .. d/2 - 1`), let `angle = pos / 10000 ** (2 * i / d)`. Then `PE[pos, 2*i] = sin(angle)` and `PE[pos, 2*i + 1] = cos(angle)`.

    positional_encoding(2, 4)[1]   # [0.8415, 0.5403, 0.0100, 1.0000]

## Constraints

- `T` and `d` are positive integers and `d` must be even. Otherwise raise `ValueError`.
- All values are between −1 and 1.
