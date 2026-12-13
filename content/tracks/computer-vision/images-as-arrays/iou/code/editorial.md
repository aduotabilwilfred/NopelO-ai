## Approach: overlap area divided by combined area

Intersection over union scores how well two boxes agree: 1 means identical, 0 means no overlap. The overlap of two boxes is the rectangle between the later left edge and earlier right edge, and likewise for top and bottom. Broadcasting computes all pairs at once:

```
ix1 = np.maximum(a[:, None, 0], b[None, :, 0])
ix2 = np.minimum(a[:, None, 2], b[None, :, 2])
inter = clip(ix2 - ix1, 0) * clip(iy2 - iy1, 0)
union = area_a[:, None] + area_b[None, :] - inter
```

Clipping at 0 means boxes that are apart, or only touch, have an intersection of 0 instead of a negative number.

## Check it on the example

The boxes [0, 0, 2, 2] and [1, 1, 3, 3] overlap in a 1 by 1 square. Each box has area 4, so the union is 4 + 4 - 1 = 7. The IoU is 1/7, about 0.1429.

## Why subtract the overlap

Adding the two areas counts the overlapping part twice, so you subtract it once to get the area covered by either box.

## Details that are tested

Inputs must have shape `(n, 4)`, with `x2 >= x1` and `y2 >= y1`. Return an `(N, M)` table. If a union is 0, as for two empty boxes, return 0 instead of dividing by zero.

## Common mistakes

Forgetting to clip a negative overlap. Dividing by the sum of areas rather than the union. Using a loop over pairs where broadcasting is much faster.
