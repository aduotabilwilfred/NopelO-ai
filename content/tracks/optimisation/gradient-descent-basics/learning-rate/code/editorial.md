## Approach: simulate and count the steps

On f(x) = 0.5 * h * x², the slope is `h * x`, so one step is `x = x - lr * h * x`, which is `x * (1 - lr * h)`. Each step multiplies `x` by that factor, and you stop once `abs(x)` is below `tol`:

```
for k in range(1, max_steps + 1):
    x = x - lr * h * x
    if abs(x) < tol:
        return k
return -1
```

## Check it on the examples

With h = 1 and lr = 0.5, the factor is 0.5, so x halves each step. Starting from 1, it needs 10 steps to fall below 0.001, since 1 / 1024 is just under that. With lr = 2, the factor is -1, so x flips sign and never shrinks: the answer is -1.

## The three regimes

If `lr * h` is between 0 and 1, x shrinks smoothly. Between 1 and 2, the factor is negative but smaller than 1 in size, so x zig-zags across zero and still shrinks, which counts as converging. At 2 or above, the size does not shrink and the descent diverges or oscillates forever.

## Details that are tested

Return 0 if the start is already within `tol`, before taking any step. Return -1 when `max_steps` runs out. `h`, `lr` and `tol` must be positive.

## Why it matters

The best safe learning rate depends on the curvature `h`. A steep valley needs a smaller step than a gentle one.

## Common mistakes

Counting from 0, so the answer is off by one. Treating a zig-zag as divergence. Forgetting the early return of 0.
