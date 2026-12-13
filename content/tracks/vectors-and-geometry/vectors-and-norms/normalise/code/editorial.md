## Approach: divide by the length

A unit vector points the same way as the original with length exactly 1. Divide every entry by the vector's length:

```
length = np.sqrt(np.sum(v * v))
return v / length
```

For [3, 4] the length is 5, so the result is [0.6, 0.8]. Check: 0.36 + 0.64 = 1.

## The zero vector has no direction

If every entry is zero, the length is zero and the division would fill the result with `nan`. There is no sensible answer, so raise `ValueError` before dividing.

## Do not change the input

`v / length` builds a new array, so the caller's vector is untouched. Writing `v /= length` would divide the caller's array in place, which breaks any code that uses `v` after the call. Converting with `np.asarray(v, dtype=float)` is safe: for a float array it returns the same object, which is fine as long as you never write into it.

## Common mistakes

Dividing by the sum of the absolute values or by the largest entry instead of the length. Dividing an integer array in place, which fails because the result is not an integer array, instead of converting to floats first.
