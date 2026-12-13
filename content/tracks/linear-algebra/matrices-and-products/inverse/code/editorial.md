## Approach: swap, negate, divide by the determinant

For `[[a, b], [c, d]]`, the inverse is the matrix `[[d, -b], [-c, a]]` divided by `a*d - b*c`. Swap the two diagonal entries, flip the sign of the other two, and scale by one over the determinant.

```
det = a * d - b * c
return np.array([[d, -b], [-c, a]]) / det
```

## Check it on the example

For [[4, 7], [2, 6]] the determinant is 24 - 14 = 10, so the inverse is [[6, -7], [-2, 4]] / 10 = [[0.6, -0.7], [-0.2, 0.4]]. Multiply it by the original and you get the identity.

## When there is no inverse

A determinant of 0 means the matrix squashes the plane onto a line, so information is lost and cannot be recovered. The problem asks for `None` in that case. Compare with a tolerance, `abs(det) < 1e-12`, rather than `== 0`, because rounding can leave a tiny non-zero number.

## Common mistakes

Forgetting to divide by the determinant. Not flipping both off-diagonal signs. Raising an error for a singular matrix when the problem asks for `None`, and returning `None` for a wrong shape when it asks for `ValueError`.
