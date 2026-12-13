## Approach: divide each step by the typical size of its gradient

Some parameters get large gradients and others small ones, so one learning rate suits neither. RMSProp keeps a running average `s` of the squared gradient and divides the step by its square root. Large-gradient parameters take smaller steps and small-gradient ones take larger steps.

```
new_s = beta * s + (1 - beta) * g * g
new_x = x - lr * g / (np.sqrt(new_s) + eps)
```

## Check it on the example

With x = 1, g = 2, s = 0, beta = 0.9 and lr = 0.01: `s` becomes 0.1 * 4 = 0.4. The step is 0.01 * 2 / sqrt(0.4), which is about 0.0316, so x becomes about 0.9684.

## Use the new s

The step uses the updated average, including the current gradient. Using the old `s` would divide by zero on the very first step.

## Why eps

`eps` is a tiny number added after the square root, so a parameter whose average is nearly zero does not produce an enormous step.

## Details that are tested

Return both the new `x` and the new `s`. Accept scalars and arrays of the same shape. Do not change the inputs.

## Where it fits

RMSProp is Adam without the momentum term and without the start-up correction. Adam is these two ideas combined.

## Common mistakes

Taking the square root of `g * g` before averaging. Using the old `s`. Putting `eps` inside the root.
