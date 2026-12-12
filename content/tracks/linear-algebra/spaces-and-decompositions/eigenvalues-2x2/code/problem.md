Implement `eigenvalues_2x2(A)`, the eigenvalues of a 2×2 matrix.

    eigenvalues_2x2([[2, 1], [1, 2]])   # [3., 1.]

The eigenvalues are the roots of `λ² - trace·λ + det = 0`:

    λ = (trace ± sqrt(trace² - 4·det)) / 2

## Constraints

- Return a NumPy array `[larger, smaller]` of floats.
- If `trace² - 4·det` is negative (below `-1e-12`) the eigenvalues are complex: return `None`.
- Raise `ValueError` if `A` is not 2×2.
- Do not use `np.linalg.eig` or `np.linalg.eigvals`.
