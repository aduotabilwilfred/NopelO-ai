## Approach: keep the strongest value in each block

Max pooling shrinks a feature map by splitting it into `size` by `size` blocks and keeping only the largest value of each. It keeps the strongest signal and discards the exact position.

```
for i in range(oh):
    for j in range(ow):
        out[i, j] = x[i*size:(i+1)*size, j*size:(j+1)*size].max()
```

The output has shape `(H // size, W // size)`. Leftover rows and columns on the bottom and right are dropped.

## Check it on the example

The 4 by 4 map split into four 2 by 2 blocks has maxima 4, 2, 2 and 8, so the result is [[4, 2], [2, 8]].

## The backward pass

Only the winning position in each block affected the output, so only it receives gradient. Every other position gets 0:

```
a, b = np.unravel_index(np.argmax(block), block.shape)
dx[i*size + a, j*size + b] += dout[i, j]
```

`np.argmax` returns the first maximum in row-major order, which matches the tie rule: if two entries are equal, the first one gets the gradient.

## Details that are tested

Raise `ValueError` if `x` is not 2-D, if `size` is not a positive integer that fits inside `x`, or if `dout` does not have the pooled shape. Do not change the inputs.

## Common mistakes

Sending gradient to every position in the block. Forgetting to add the block's offset back to the full-map index. Letting a tie split the gradient.
