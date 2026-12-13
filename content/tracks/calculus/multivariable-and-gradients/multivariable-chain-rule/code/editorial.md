## Approach: gradient row times Jacobian

When one step of a computation turns `n` inputs into `m` outputs, and you know how a final loss changes with each output (`grad_out`, length `m`), the chain rule gives how the loss changes with each input. Multiply the gradient by the Jacobian:

```
return grad_out @ J
```

With `J` of shape (m, n), that is a length-m vector times an (m, n) matrix, which gives a length-n result.

## Check it on the example

grad_out = [1, 2], J = [[1, 2, 3], [4, 5, 6]]. Each input gets contributions from every output: the first is 1*1 + 2*4 = 9, the second 1*2 + 2*5 = 12, the third 1*3 + 2*6 = 15. Result: [9, 12, 15].

## Why this is backpropagation

Backpropagation is this operation repeated from the last step to the first. Each layer receives the gradient from the layer above, multiplies it by its own Jacobian, and passes the result down. The name vector-Jacobian product reflects that you never need the full chain of Jacobians multiplied together.

## Details that are tested

`grad_out` must be 1-D and `J` 2-D, with the number of rows of `J` equal to the length of `grad_out`. Otherwise raise `ValueError`. Return a new float array.

## Common mistakes

Writing `J @ grad_out`, which needs the other shape and fails or gives a different answer. Mixing up the number of inputs and outputs.
