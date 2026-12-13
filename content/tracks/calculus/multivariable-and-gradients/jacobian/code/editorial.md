## Approach: one column per input

When a function takes `n` numbers and returns `m` numbers, its derivative is an `m` by `n` table. Row `i` is output `i`, column `j` is input `j`, and the entry says how much output `i` changes when input `j` is nudged. A column at a time, nudge input `j` and take the central difference of the whole output vector:

```
up[j] += h; down[j] -= h
J[:, j] = (f(up) - f(down)) / (2 * h)
```

## Check it on the example

f(v) = [v0 * v1, v0 + v1²] at [2, 3]. The exact Jacobian is [[v1, v0], [1, 2 v1]] = [[3, 2], [1, 6]]. The first row is the gradient of the first output, the second row is the gradient of the second.

## Reading the shape

To size the result you need `m`, which you only know by calling `f` once. Call it at the original point and take the size of the output. The result has shape `(m, n)`.

## Special cases

If `m` is 1 the Jacobian is a single row, the gradient. If `f` is a linear map `A x`, the Jacobian is `A` itself, which is a useful test.

## Details that are tested

Use the given `h`. Do not change the input. Raise `ValueError` for an empty or non-1-D point.

## Common mistakes

Filling rows instead of columns, which gives the transpose. Forgetting that the output is a vector, so the difference is a vector too.
