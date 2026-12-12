Implement `poly_derivative(coeffs)`, the derivative of a polynomial.

The polynomial `c0 + c1 x + c2 x² + ...` is stored as `[c0, c1, c2, ...]`, lowest power first.

    poly_derivative([5, 3, 2])   # [3., 4.]   because 5 + 3x + 2x² has slope 3 + 4x
    poly_derivative([7])         # [0.]       a constant has slope 0

The power rule sends `c_k x^k` to `k c_k x^(k-1)`: the constant term disappears, and each other coefficient is multiplied by its power.

## Constraints

- `coeffs` is a non-empty 1-D list or array. Return a float array of length `len(coeffs) - 1`, or `[0.0]` for a constant.
- Raise `ValueError` if `coeffs` is empty or not 1-D.
- Do not change the array that was passed in.
