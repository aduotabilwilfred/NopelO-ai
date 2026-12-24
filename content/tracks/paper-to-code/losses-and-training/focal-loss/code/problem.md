Implement the loss of one image, from logits.

    focal_loss(logits, y, alpha=0.25, gamma=2.0)

`logits` and `y` are 1-D arrays with one entry for each candidate box, and y is 1 for positives and 0 for background. With p = sigmoid(logits):

    p_t     = p      if y = 1,  1 - p      otherwise
    alpha_t = alpha  if y = 1,  1 - alpha  otherwise
    FL      = -alpha_t * (1 - p_t)^gamma * log(p_t)

Return the sum of FL over all candidates divided by the number of positives, as a float.

## Constraints

- With no positives, divide by 1.
- Finite for logits of any size, including confident mistakes.
