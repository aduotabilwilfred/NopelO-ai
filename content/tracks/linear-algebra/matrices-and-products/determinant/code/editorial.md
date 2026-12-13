## Approach: the formulas, written out

For a 1×1 matrix the determinant is its only entry. For a 2×2 matrix `[[a, b], [c, d]]` it is `a*d - b*c`: multiply down the main diagonal, then subtract the other diagonal.

For 3×3, expand along the first row. Each entry of that row multiplies the determinant of the 2×2 block left when you cross out its row and column, and the signs alternate plus, minus, plus:

```
a * (e*i - f*h) - b * (d*i - f*g) + c * (d*h - e*g)
```

## Check it on the example

For [[3, 1], [2, 4]] the answer is 3*4 - 1*2 = 10. A non-zero determinant means the matrix can be undone, and its size tells you how much it scales area.

## Details that are tested

The minus sign on the middle term is the usual slip. A 3×3 matrix with two equal rows has determinant 0, which is a quick test of your signs. Check the shape first: it must be square and no bigger than 3×3, otherwise raise `ValueError`. Return a Python `float`.

## Common mistakes

Using plus on all three terms. Taking the cofactor block from the wrong rows or columns. Returning a NumPy scalar instead of a float.
