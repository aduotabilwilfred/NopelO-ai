## Approach: keep the best box, drop its near-duplicates, repeat

A detector often fires several boxes on the same object. Non-max suppression keeps the most confident one and removes the others that overlap it too much.

```
order = np.argsort(-scores, kind="stable")
keep = []
while order.size:
    i = order[0]
    keep.append(int(i))
    rest = order[1:]
    overlap = iou_with(boxes[i], boxes[rest])
    order = rest[overlap <= iou_threshold]
```

Sorting by negative score puts the highest first, and the stable sort puts the lower index first on ties.

## Check it on the example

Three boxes with scores 0.9, 0.8 and 0.7. Box 0 is kept. Its overlap with box 1 is 81 of a union of 119, about 0.68, which is above 0.5, so box 1 is removed. Box 2 is far away, with overlap 0, so it stays and is kept next. The answer is [0, 2].

## Only kept boxes suppress

A box that was already removed must not remove anyone else. The loop does this naturally, because it only compares against the box it has just kept.

## The threshold

A box is removed only if its overlap is strictly greater than the threshold, so exactly equal is kept.

## Details that are tested

Return the kept indices as an integer array, in the order they were kept. Raise `ValueError` for bad shapes or a threshold outside [0, 1].

## Common mistakes

Using `>=` for the threshold. Sorting ascending. Comparing every pair rather than only against kept boxes.
