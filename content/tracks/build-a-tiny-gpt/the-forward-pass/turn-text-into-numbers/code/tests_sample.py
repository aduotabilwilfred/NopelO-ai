import numpy as np
from nopelo_testing import case, check


@case()
def vocabulary_is_sorted_and_unique(solution):
    check.value("".join(solution.build_vocab("hello")) == "ehlo", True)


@case()
def encode_gives_positions(solution):
    check.value(solution.encode("cab", ["a", "b", "c"]), [2, 0, 1])
