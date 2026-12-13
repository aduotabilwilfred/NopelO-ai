## Approach: keep what falls inside the fences

Tukey's rule treats a value as an outlier if it is far outside the middle half of the data. The interquartile range is the distance between the 25th and 75th percentiles. The fences sit 1.5 of those ranges beyond each end:

```
q1, q3 = np.percentile(x, [25, 75])
iqr = q3 - q1
low, high = q1 - 1.5 * iqr, q3 + 1.5 * iqr
return x[(x >= low) & (x <= high)]
```

## Check it on the example

For [1, 2, 3, 4, 100]: `q1 = 2`, `q3 = 4`, so the range is 2 and the fences are -1 and 7. The value 100 is above 7 and is dropped, leaving [1, 2, 3, 4].

## Why the quartiles

The mean and standard deviation are themselves pulled by an outlier. Percentiles barely move, which makes the rule robust against exactly the values it is looking for.

## Details that are tested

The fences themselves are kept (`<=` and `>=`). The original order is preserved, which boolean indexing does. Raise `ValueError` unless `x` is a non-empty 1-D array of finite numbers. Do not change the input.

## Common mistakes

Using strict comparisons, which drops values exactly on a fence. Sorting the data before returning it. Using a standard deviation rule instead.
