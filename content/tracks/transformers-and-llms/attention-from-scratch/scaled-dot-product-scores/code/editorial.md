## Approach: compare every query with every key, then scale

Attention starts by asking, for each query vector, how well it matches each key vector. The dot product measures that match, and one matrix product computes all pairs:

```
return Q @ K.T / np.sqrt(d)
```

Entry `[i, j]` is `Q[i] · K[j] / sqrt(d)`.

## Why divide by sqrt(d)

A dot product of `d` numbers grows with `d`, with a typical size around `sqrt(d)`. Large scores push the softmax into a state where one entry is nearly 1 and the rest nearly 0, where gradients vanish. Dividing by `sqrt(d)` keeps the scores in a sensible range whatever the width.

## Check it on the example

The query [1, 2] against keys [3, 4] and [1, 0], with `d = 2`. The dot products are 11 and 1. Dividing by `sqrt(2)` gives 7.778 and 0.707.

## Shapes

`Q` is `(Tq, d)` and `K` is `(Tk, d)`, so the result is `(Tq, Tk)`: one row per query and one column per key. Transposing `K` is what makes the inner dimensions match.

## Details that are tested

Raise `ValueError` if either input is not 2-D, or if they do not have the same number of columns. Do not change the inputs.

## Common mistakes

Dividing by `d` instead of `sqrt(d)`. Forgetting the transpose. Taking the softmax here, which is the next step.
