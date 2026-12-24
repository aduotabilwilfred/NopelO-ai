Implement the training loss of the paper.

    distillation_loss(student_logits, teacher_logits, labels, T, alpha)

Both logit arrays have shape (N, K) and `labels` holds N class indices. With p and q the teacher's and the student's distributions at temperature T:

    L = alpha * T^2 * H(p, q) + (1 - alpha) * H(y, softmax(student_logits))

where H is cross-entropy, averaged over the N examples. Return a float.

## Constraints

- Finite for logits in the thousands, for any T > 0.
- Do not change the inputs.
