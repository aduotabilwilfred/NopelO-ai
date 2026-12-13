Implement `non_max_suppression(boxes, scores, iou_threshold)`. `boxes` has shape `(N, 4)` with rows `[x1, y1, x2, y2]`; `scores` has shape `(N,)`.

Greedy NMS:

1. Order the boxes by score, highest first (ties: lower index first).
2. Keep the best remaining box and remove every other remaining box whose IoU with it is **greater than** `iou_threshold`.
3. Repeat on the boxes that are left.

Return the indices of the kept boxes as an integer array, in the order they were kept.

    boxes = np.array([[0, 0, 10, 10], [1, 1, 11, 11], [20, 20, 30, 30]])
    non_max_suppression(boxes, np.array([0.9, 0.8, 0.7]), 0.5)    # [0, 2]

## Constraints

- Only boxes that were kept may suppress others.
- Raise `ValueError` if the shapes do not fit or the threshold is outside `[0, 1]`.
