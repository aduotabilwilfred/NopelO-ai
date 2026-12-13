Implement `topk_gate(logits, k)`. `logits` has shape `(N, E)`: one router score per token and expert.

For every token (row): keep the `k` largest logits (on ties the lower expert number wins), compute a softmax over those `k` values, and return a `(N, E)` array that holds these weights at the kept positions and `0` elsewhere.

    topk_gate(np.array([[2., 1., 0.]]), 2)    # [[0.7311, 0.2689, 0.]]

## Constraints

- Each row sums to `1`. Use a numerically stable softmax (huge logits must not give `nan`).
- Raise `ValueError` if `logits` is not 2-D or if `k` is not an integer with `1 <= k <= E`.
