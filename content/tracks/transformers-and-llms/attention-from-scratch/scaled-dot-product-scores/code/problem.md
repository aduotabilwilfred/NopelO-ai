Implement `attention_scores(Q, K)`. `Q` has shape `(Tq, d)` and `K` has shape `(Tk, d)`. Return the matrix of scaled dot products, of shape `(Tq, Tk)`: entry `[i, j]` is `Q[i] · K[j] / sqrt(d)`.

    Q = np.array([[1.0, 2.0]])
    K = np.array([[3.0, 4.0], [1.0, 0.0]])
    attention_scores(Q, K)   # [[7.778, 0.707]]

## Constraints

- Raise `ValueError` if `Q` or `K` is not 2-D, or if they do not have the same number of columns.
- Do not change the arrays that were passed in.
