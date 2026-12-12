Implement `sigmoid_grad(x)`, the derivative of the sigmoid function `σ(x) = 1 / (1 + exp(-x))`.

    sigmoid_grad(0)   # 0.25
    sigmoid_grad(2)   # 0.1049...

The slope is `σ(x) · (1 − σ(x))`. Written with `e = exp(-|x|)` it becomes `e / (1 + e)²`, which gives the same number for positive and negative `x` and never overflows.

## Constraints

- `x` is a number or a NumPy array. The result has the same shape as `x`.
- Large inputs such as `x = 1000` and `x = -1000` must give a finite answer (essentially 0), not `nan`.
