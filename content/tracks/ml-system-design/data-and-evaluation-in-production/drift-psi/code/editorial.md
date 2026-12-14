## Approach: bin by the reference quantiles, compare shares

Take the inner quantile edges of the reference, so each bin holds about the same share of it. `np.searchsorted(..., side="right")` puts a value on an edge into the upper bin and gives open-ended outer bins for free.

```
inner = np.unique(np.quantile(expected, np.linspace(0, 1, bins + 1))[1:-1])
e = bincount(searchsorted(inner, expected, side="right")) / n_e
a = bincount(searchsorted(inner, actual, side="right")) / n_a
psi = sum((a - e) * log(a / e))     # after flooring both at 1e-4
```

## Check it on a simple case

Shares [0.5, 0.5] against [0.7, 0.3]: 0.067 + 0.102 = 0.169.

## Details that are tested

Values beyond the reference range land in the end bins rather than being dropped. A constant reference collapses to one bin and stays finite. Empty inputs or fewer than 2 bins raise `ValueError`.

## Common mistakes

Using `np.histogram` with the raw quantile edges, which drops outside values. Taking edges from the new data. Not flooring the shares, giving `inf`.
