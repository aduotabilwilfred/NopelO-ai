## Approach: multiply, then add

The dot product is the sum of the products of matching entries. With NumPy that is two steps: multiply the arrays element by element, then sum the result. There is no loop to write.

```
products = a * b       # [1*3, 2*4] = [3, 8]
return float(np.sum(products))   # 11.0
```

## Check the inputs first

Two vectors can only be dotted when they have the same length. `a.shape != b.shape` catches a length mismatch, and `a.ndim != 1` rejects matrices, which would silently multiply and sum in the wrong way. Raise `ValueError` before doing any arithmetic.

## Why convert to float arrays

`np.asarray(a, dtype=float)` turns lists and integer arrays into one predictable type, so `[1, 2]` and `np.array([1, 2])` behave the same. Returning `float(...)` gives the caller a plain number instead of a NumPy scalar, which is what the problem asks for.

## Common mistakes

Writing `np.sum(a, b)` passes `b` as the axis, not as a second array. Forgetting the length check makes NumPy broadcast a length-1 vector against a longer one and return a number that looks right but is not a dot product.
