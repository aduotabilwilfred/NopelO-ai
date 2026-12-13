## Approach: look just left and just right, and see if they agree

A limit asks what value `f` is heading towards as `x` approaches `a`, without ever using `f(a)` itself, which may be undefined. Numerically, look a tiny step either side and compare:

```
left = f(a - h)
right = f(a + h)
```

## The three outcomes

If either side is not finite (`nan` or `inf`), or is enormous, the function is blowing up and there is no limit. If the sides disagree by more than the tolerance, there is a jump and no limit. Otherwise both sides agree, so return their average.

```
if abs(left - right) > 1e-3 * max(1.0, abs(left), abs(right)):
    return None
return float((left + right) / 2)
```

The tolerance is relative, so it scales for big values and has a floor of 1 for small ones.

## Check it on the examples

`(x² - 1) / (x - 1)` is undefined at 1, but for any other `x` it equals `x + 1`, so both sides are about 2. `abs(x) / x` is -1 just left of 0 and 1 just right, so the sides disagree and the answer is `None`.

## Never call f(a)

At the point itself the function may divide by zero. Only evaluate at `a - h` and `a + h`.

## Common mistakes

Using an absolute tolerance, which fails for large values. Checking finiteness after subtracting, when `inf - inf` has already become `nan`. Returning the left side only.
