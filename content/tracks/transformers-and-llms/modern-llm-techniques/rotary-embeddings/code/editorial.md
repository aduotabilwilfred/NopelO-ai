## Approach: rotate each pair of features by an angle that depends on position

Rotary embeddings encode position by turning the query and key vectors. Features are grouped in pairs, and pair `i` is rotated by `position * base ** (-2i / d)`. The rotation is a 2-D one:

```
new_even = even * cos - odd * sin
new_odd  = even * sin + odd * cos
```

```
freqs = base ** (-2.0 * np.arange(d // 2) / d)
angles = positions[:, None] * freqs[None, :]
out[:, 0::2] = x[:, 0::2] * cos - x[:, 1::2] * sin
out[:, 1::2] = x[:, 0::2] * sin + x[:, 1::2] * cos
```

## Check it on the example

The pair (1, 0) at position 1.5708 (a quarter turn) rotates by 90 degrees. `cos` is about 0 and `sin` is about 1, so the result is about (0, 1).

## Why rotation helps

The dot product of two rotated vectors depends only on the difference of their angles, so on the relative distance between the tokens, not on their absolute positions. The attention scores therefore know how far apart two tokens are.

## Multiple speeds

The first pairs rotate quickly with position, and the last pairs rotate slowly, like the hands of a clock. Together they can tell nearby from distant positions.

## Details that are tested

Raise `ValueError` if `x` is not 2-D, if `d` is odd, or if `positions` does not have one value per row. A rotation keeps each pair's length, so the vector's norm is unchanged. Do not change the inputs.

## Common mistakes

Using adjacent halves of the vector instead of even and odd pairs. Using the wrong sign in the rotation. Applying the same angle to every pair.
