import numpy as np
from nopelo_testing import case, check



@case()
def same_direction(solution):
    check.value(solution.cosine_similarity([1, 0], [1, 0]), 1.0)


@case()
def right_angles(solution):
    check.value(solution.cosine_similarity([1, 0], [0, 1]), 0.0)
