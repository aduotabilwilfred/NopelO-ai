## Approach: running total divided by running count

The running mean at step `k` is the average of the first `k + 1` samples. A cumulative sum gives all the running totals at once, and dividing by the counts 1, 2, 3, ... gives the running means:

```
return np.cumsum(x) / np.arange(1, x.size + 1)
```

## Check it on the example

For [4, 2, 6, 0] the cumulative sums are [4, 6, 12, 12] and the counts are [1, 2, 3, 4], so the running means are [4, 3, 4, 3].

## What it shows

As you collect more samples, the running mean settles towards the true mean. Early values bounce around, and later ones barely move, because each new sample is only one of many. That is the law of large numbers, and it is why averaging over many trials makes an estimate trustworthy.

## Details that are tested

Return a float array the same length as the input. The count starts at 1, not 0, or the first entry would divide by zero. Raise `ValueError` for empty or non-1-D input, and never change the input.

## Why not a loop

Summing a fresh slice for every step does a lot of repeated work. `cumsum` does it in one pass, which matters when the sample is long.

## Common mistakes

Using `np.arange(x.size)` for the counts. Dividing the cumulative sum by the total length instead of the running count.
