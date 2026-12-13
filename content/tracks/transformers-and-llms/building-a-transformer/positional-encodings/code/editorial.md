## Approach: give every position its own pattern of waves

Attention treats a sentence as an unordered set, so the model needs position information added to each token. The sinusoidal table gives position `pos` a vector of sines and cosines at different frequencies:

```
angle = pos / 10000 ** (2 * i / d)
PE[pos, 2*i]     = sin(angle)
PE[pos, 2*i + 1] = cos(angle)
```

Early dimension pairs change quickly with position, and later pairs change slowly, a bit like the digits of a counter.

## Check it on the example

For `d = 4` at position 1: the first pair has an angle of 1, giving `sin 1 = 0.8415` and `cos 1 = 0.5403`. The second pair has an angle of `1 / 10000^0.5 = 0.01`, giving 0.0100 and 1.0000. So the row is [0.8415, 0.5403, 0.0100, 1.0000].

## Building it without a loop

```
pos = np.arange(T)[:, None]
i = np.arange(d // 2)[None, :]
angle = pos / (10000.0 ** (2 * i / d))
pe[:, 0::2] = np.sin(angle)
pe[:, 1::2] = np.cos(angle)
```

Broadcasting a column of positions against a row of frequencies gives every angle at once. The `0::2` and `1::2` slices fill the even and odd columns.

## Details that are tested

`T` must be positive, and `d` must be even and at least 2. All values lie in [-1, 1].

## Common mistakes

Interleaving sine and cosine the wrong way round. Using `i` where `2 * i` belongs in the exponent. Dividing by `d // 2` instead of `d`.
