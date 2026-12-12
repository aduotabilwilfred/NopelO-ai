Implement `inverse_2x2(A)`, the inverse of a 2×2 matrix.

    inverse_2x2([[4, 7], [2, 6]])   # [[0.6, -0.7], [-0.2, 0.4]]

For `[[a, b], [c, d]]` the inverse is `[[d, -b], [-c, a]]` divided by `a*d - b*c`.

## Constraints

- Return a NumPy array of floats.
- If the determinant is 0 (use a tolerance of `1e-12`), the matrix has no inverse: return `None`.
- Raise `ValueError` if `A` is not 2×2.
- Do not use `np.linalg.inv`.
