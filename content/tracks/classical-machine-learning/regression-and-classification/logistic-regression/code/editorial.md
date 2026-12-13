## Approach: gradient descent on a model that outputs probabilities

Logistic regression predicts the chance that a label is 1. It takes a linear score, `A @ theta`, and squashes it into (0, 1) with the sigmoid. Training moves `theta` along the gradient of the cross-entropy loss, which has a neat form:

```
p = sigmoid(A @ theta)
theta = theta - lr * A.T @ (p - y) / n
```

The error `p - y` is how far each probability is from its label, and `A.T @ ...` spreads that error across the weights.

## Check it on the example

Points 0, 1, 2, 3 with labels 0, 0, 1, 1. After training, the score is negative on the left and positive on the right, crossing zero around 1.5. Predicting 1 when the score is above 0 gives [0, 0, 1, 1].

## Clipping the score

`exp(-z)` overflows for a large negative `z`. Clip the score to [-500, 500] before applying the sigmoid so it stays finite. The sigmoid is already flat there, so the answer is unchanged.

## Details that are tested

Put a column of ones first, so the intercept is `theta[0]`. Start from zeros. `steps = 0` returns zeros. Raise `ValueError` for bad shapes, labels other than 0 and 1, negative `steps` or non-positive `lr`.

## Why not least squares

For a yes-or-no label, squared error gives a poor, non-convex fit. Cross-entropy with a sigmoid is convex, so gradient descent reliably finds the best weights.

## Common mistakes

Using `(y - p)` with the wrong sign. Dividing by `d` instead of `n`. Forgetting the intercept column.
