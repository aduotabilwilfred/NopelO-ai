## Approach: dot product over the two lengths

Cosine similarity compares direction only. Divide the dot product by the product of the two lengths, and the sizes of the vectors cancel out. Two texts about the same topic score high even if one is much longer.

```
length_a = np.sqrt(np.sum(a * a))
length_b = np.sqrt(np.sum(b * b))
value = np.sum(a * b) / (length_a * length_b)
```

## The zero vector

A vector with length zero has no direction, so the ratio is undefined and the division would produce `nan`. Check both lengths before dividing and raise `ValueError`.

## Staying inside [-1, 1]

In exact maths the result is always between -1 and 1. In floating point, two identical vectors can give `1.0000000000000002`. `np.clip(value, -1.0, 1.0)` removes that rounding noise so callers can safely pass the result to `arccos`, which fails outside that range.

## Common mistakes

Using `np.linalg.norm` or `np.dot` is ruled out by the problem, and `np.sum(a * a)` is the same thing spelled out. Dividing by `length_a * length_b` after clipping the pieces separately, instead of clipping the final value, can still leave the answer outside the range.
