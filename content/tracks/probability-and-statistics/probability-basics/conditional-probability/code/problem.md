Implement `conditional_probability(table, i, j)`, the probability that `A = i` given that `B = j`.

`table[i, j]` counts how many cases have `A = i` and `B = j`.

    table = [[30, 10],
             [20, 40]]
    conditional_probability(table, 0, 0)   # 0.6  = 30 / (30 + 20)

Divide the entry by the total of column `j`.

## Constraints

- `table` is a 2-D list or array of non-negative numbers. Counts or probabilities both work.
- Raise `ValueError` if `table` is not 2-D, has a negative entry, if `i` or `j` is out of range (negative indices are not allowed), or if column `j` totals zero.
- Return a plain `float`.
