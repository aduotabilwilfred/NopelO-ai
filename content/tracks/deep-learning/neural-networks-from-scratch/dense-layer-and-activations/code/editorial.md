## Approach: one matrix product, then a squashing function

A dense layer mixes its inputs with weights, adds a bias, then applies a non-linear activation:

```
z = X @ W + b
```

Without a non-linearity, stacking layers would just be one big linear map. The activation is what lets a network bend.

## The four activations

`relu` keeps positive values and zeroes the rest: `np.maximum(z, 0)`. `tanh` squashes into (-1, 1). `identity` returns `z` unchanged, for output layers. `sigmoid` squashes into (0, 1).

## A sigmoid that does not overflow

The obvious `1 / (1 + exp(-z))` overflows for very negative `z`, because `exp(1000)` is infinite. Use two forms and pick by sign:

```
pos = z >= 0
out[pos]  = 1 / (1 + np.exp(-z[pos]))
e = np.exp(z[~pos])
out[~pos] = e / (1 + e)
```

Each branch only ever exponentiates a value that is zero or negative, so it stays between 0 and 1 even at plus or minus 1000.

## Check it on the example

`X = [[1, -2]]`, `W = [[1, 2], [3, -1]]`, `b = [1, 0]` gives `z = [1 - 6 + 1, 2 + 2 + 0] = [-4, 4]`. ReLU turns that into [0, 4].

## Details that are tested

Raise `ValueError` for an unknown activation name, or when the shapes are not `X (n, d_in)`, `W (d_in, d_out)`, `b (d_out,)`. Do not change the inputs.

## Common mistakes

Using the naive sigmoid. Computing `W @ X` in the wrong order. Mutating `z` in place and changing the caller's array.
