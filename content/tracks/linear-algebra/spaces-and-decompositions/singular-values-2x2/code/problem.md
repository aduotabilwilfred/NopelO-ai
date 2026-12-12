Implement `singular_values_2x2(A)`, the singular values of a 2×2 matrix.

    singular_values_2x2([[3, 0], [0, -2]])   # [3., 2.]

Steps: form `M = A.T @ A`, find the eigenvalues of `M` from its trace and determinant (`(tr ± sqrt(tr² - 4·det)) / 2`), clip tiny negative values to 0, and take square roots.

## Constraints

- Return a NumPy array `[larger, smaller]` of floats.
- Raise `ValueError` if `A` is not 2×2.
- Do not use `np.linalg.svd`, `np.linalg.eig`, `np.linalg.eigvals` or `np.linalg.norm`.
