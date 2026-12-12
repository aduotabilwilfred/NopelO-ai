import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    check.value(solution.edit_distance("kitten", "sitting"), 3)
    check.value(solution.edit_distance("", "abc"), 3)
