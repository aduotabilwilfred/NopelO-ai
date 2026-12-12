Implement `det(A)`, the determinant of a 1×1, 2×2 or 3×3 matrix.

    det([[3, 1], [2, 4]])   # 3*4 - 1*2 = 10

For a 2×2 matrix `[[a, b], [c, d]]` it is `a*d - b*c`. For a 3×3 matrix `[[a, b, c], [d, e, f], [g, h, i]]` use cofactor expansion along the first row:

    a*(e*i - f*h) - b*(d*i - f*g) + c*(d*h - e*g)

Note the minus sign in the middle term.

## Constraints

- Return a plain float.
- Raise `ValueError` if `A` is not square, or is larger than 3×3.
- Do not use `np.linalg.det`.
