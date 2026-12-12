Implement `conv_output_size(n, k, stride=1, pad=0)`: the number of positions a kernel of size `k` can take along an input of size `n`, with stride `stride` and `pad` zeros added on each side.

    conv_output_size(28, 3)               # 26
    conv_output_size(28, 3, stride=2, pad=1)   # 14

## Constraints

- Return a Python `int`, rounded down.
- Raise `ValueError` if an argument is not an integer, if `n`, `k` or `stride` is below 1, if `pad` is negative, or if the kernel does not fit (`k > n + 2 * pad`).
