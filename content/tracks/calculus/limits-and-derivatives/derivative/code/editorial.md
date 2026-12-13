## Approach: look a step either side

The derivative is the slope of the function at a point. A computer cannot take a limit, so it uses a tiny step `h` and measures the slope across it. The central difference looks one step each way:

```
return (f(x + h) - f(x - h)) / (2 * h)
```

For f(x) = x² at x = 3 with h = 1e-5, that gives about 6, which is 2x.

## Why central is better than one-sided

The one-sided version `(f(x + h) - f(x)) / h` is off by an amount proportional to `h`. Looking both ways cancels that leading error, so the error is proportional to `h²`, which is far smaller for the same step.

## Choosing h

Too big and the slope is a poor estimate. Too small and `f(x + h)` and `f(x - h)` are almost equal, so subtracting them wipes out most of the digits you have. Around 1e-5 balances the two for ordinary functions.

## Details that are tested

Use the `h` you are given rather than a fixed number, since the tests pass different values. The width of the step is `2 * h`, which is easy to get wrong.

## Common mistakes

Dividing by `h` instead of `2 * h`. Hard-coding `h`. Calling the function once instead of twice.
