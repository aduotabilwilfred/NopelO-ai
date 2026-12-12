import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    check.value(solution.bag_of_words("The cat sat on the mat.", ["the", "cat", "dog", "mat"]), [2, 1, 0, 1])
