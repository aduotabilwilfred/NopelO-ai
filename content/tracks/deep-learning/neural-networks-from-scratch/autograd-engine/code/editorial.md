## Approach: remember how each value was made, then replay it backwards

Each `Value` stores its number, its gradient, the values it came from (`_prev`), and a small function `_backward` that passes gradient on to those inputs using the chain rule. Every operation builds a new `Value` and attaches the right rule:

```
def __mul__(self, other):
    out = Value(self.data * other.data, (self, other))
    def _backward():
        self.grad  += other.data * out.grad
        other.grad += self.data * out.grad
    out._backward = _backward
    return out
```

Addition passes the gradient through unchanged. A power `x ** k` gives `k * x ** (k - 1)`. `tanh` gives `1 - t²`, `exp` gives itself, and `relu` gives 1 where the output is above 0 and 0 otherwise.

## Backward order

`backward()` first lists the values in topological order, meaning every value comes after the ones it depends on. It sets the final gradient to 1, then walks the list in reverse, calling each `_backward`. Doing it in this order guarantees a value's gradient is complete before it is passed on.

## Check it on the example

For `c = a * b + a` with a = 2 and b = -3: `dc/da = b + 1 = -2` and `dc/db = a = 2`. The `a` appears twice, so its two contributions are added. That is why the updates use `+=`.

## Details that are tested

Numbers on either side of an operator are wrapped in a `Value`. Subtraction and division are built from addition, negation and power -1. The derivative of `relu` at exactly 0 is 0, so test `out.data > 0`. Use an iterative or recursive visit with a `seen` set so shared values are only processed once.

## Common mistakes

Writing `=` instead of `+=`, so a reused value keeps only one contribution. Running `_backward` in the wrong order. Visiting a shared node twice.
