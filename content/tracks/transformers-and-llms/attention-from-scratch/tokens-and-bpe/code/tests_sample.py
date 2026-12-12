import numpy as np
from nopelo_testing import case, check


@case()
def merges_both_occurrences(solution):
    check.value(solution.bpe_merge([1, 2, 3, 1, 2], (1, 2), 9), [9, 3, 9])


@case()
def merges_do_not_overlap(solution):
    check.value(solution.bpe_merge([1, 1, 1], (1, 1), 7), [7, 1])
