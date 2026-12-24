## The bug: state that outlives the step

`grad` is created once, before the loop, and every step adds to it. At step 2 it holds the gradient from step 1 plus the new one, at step 3 three of them, and the effective step size grows each time until training overshoots.

## The fix

Create it inside the step loop so each step starts from zero:

```
for _ in range(steps):
    grad = np.zeros(d)
    for i in range(n): ...
```

## How to find it yourself

Compute the gradient at step 2 independently, from the new weights only, and compare it with what the loop used. They differ by exactly the old gradient. In PyTorch the same mistake is forgetting `optimizer.zero_grad()`.
