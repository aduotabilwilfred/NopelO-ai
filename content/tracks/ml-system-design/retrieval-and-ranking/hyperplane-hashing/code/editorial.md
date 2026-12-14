## Approach: signs of projections, packed into an integer

Project every vector on every plane with one matrix product, keep the sign, then weight bit `j` by `2**j` and sum.

```
bits = (X @ P.T) > 0
weights = 1 << np.arange(b)
return (bits * weights).sum(axis=1)
```

## Check it on the example

(2, -1) projects to (2, -1): bits 1, 0 so code 1. (-1, 3) gives bits 0, 1 so code 2. (1, 1) gives 1 + 2 = 3.

## Details that are tested

The comparison is strictly `> 0`, so a point exactly on a plane gets a 0 bit. Scaling a vector does not change its code. Opposite vectors have complementary codes. Up to 30 bits stay within a 64-bit integer.

## Common mistakes

Using `>= 0`. Reversing the bit order. Returning the bit matrix instead of packed integers.
