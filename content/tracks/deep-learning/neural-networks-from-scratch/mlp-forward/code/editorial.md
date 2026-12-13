## Approach: loop over the layers, applying ReLU between them

A multi-layer perceptron is just dense layers one after another. Each takes the previous output as its input:

```
for i, (W, b) in enumerate(layers):
    h = h @ W + b
    if i < len(layers) - 1:
        h = np.maximum(h, 0)
```

ReLU goes after every layer except the last, so the final output can be any number, as a regression or logits output needs.

## Check it on the example

Input [1, 2]. The first layer, with weights [[1, -1], [1, 1]], gives [1 + 2, -1 + 2] = [3, 1]. ReLU leaves both unchanged. The second layer, with weights [[1], [-2]] and bias 0.5, gives 3 - 2 + 0.5 = 1.5.

## Checking shapes as you go

Before each multiplication, check that the width of `h` matches the number of rows of `W`, and that `b` matches the number of columns of `W`. A clear `ValueError` naming the layer is much easier to debug than a NumPy broadcasting error.

## Details that are tested

Raise `ValueError` if `layers` is empty, or if any layer does not fit the one before it. Do not change the inputs.

## Common mistakes

Applying ReLU after the last layer. Applying it before the first multiplication. Reusing the name `h` in a way that overwrites the input array in place.
