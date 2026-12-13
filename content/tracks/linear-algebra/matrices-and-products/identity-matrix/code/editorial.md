## Approach: zeros, then a diagonal of ones

The identity matrix has ones on the main diagonal and zeros everywhere else. Multiplying by it changes nothing, like multiplying a number by 1.

```
out = np.zeros((n, n))
for i in range(n):
    out[i, i] = 1.0
return out
```

For n = 2 this gives [[1, 0], [0, 1]].

## Details that are tested

`np.zeros` already gives floats, so the result has the right type. Raise `ValueError` for n below 1 before building anything. The shape is `(n, n)`, always square.

## Why it matters

Orthogonality, inverses and many tests compare a product against the identity, so you will meet it constantly: `A @ inverse(A)` should equal it, up to rounding.

## Common mistakes

Setting `out[i][i] = 1` on an integer array, which keeps integers. Using `np.eye`, which the problem rules out. Filling the diagonal with n instead of 1.
