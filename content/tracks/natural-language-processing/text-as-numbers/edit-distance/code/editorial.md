## Approach: build the answer one prefix at a time

The edit distance is the fewest single-character changes (insert, delete or swap) that turn `a` into `b`. Let `D[i][j]` be the distance between the first `i` characters of `a` and the first `j` of `b`. Each cell comes from three neighbours:

```
cost = 0 if a[i-1] == b[j-1] else 1
cur[j] = min(prev[j] + 1,          # delete from a
             cur[j-1] + 1,         # insert into a
             prev[j-1] + cost)     # match or substitute
```

The first row is `0, 1, 2, ...` (turning an empty string into `b` takes `j` insertions), and the first entry of each new row is `i` (deleting `i` characters).

## Check it on the example

"kitten" to "sitting" takes 3 steps: change k to s, change e to i, then add a g on the end. The table's final cell holds 3.

## Only the previous row

Each row depends only on the row above, so keep two lists, `prev` and `cur`, instead of the full table. Memory is then proportional to the length of `b`, not the product of both lengths.

## Details that are tested

The comparison is case-sensitive. Raise `ValueError` if either argument is not a string. Return a plain `int`.

## Common mistakes

Forgetting the initial row and column. Using `+ cost` for insertions and deletions. Assigning `prev = cur` without making a new `cur` each row, so the rows overwrite each other.
