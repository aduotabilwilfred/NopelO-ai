Implement `edit_distance(a, b)`: the Levenshtein distance between two strings. Insertions, deletions and substitutions each cost `1`; matching characters cost `0`. Return a Python `int`. The comparison is case-sensitive.

    edit_distance("kitten", "sitting")    # 3

## Constraints

- Raise `ValueError` if either argument is not a string.
- Work with the previous row only: do not build the whole table for long strings.
