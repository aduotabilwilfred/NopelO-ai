import numpy as np
from nopelo_testing import case, check



@case()
def opposite_directions(solution):
    check.value(solution.cosine_similarity([1, 2], [-1, -2]), -1.0)


@case()
def length_does_not_matter(solution):
    check.value(solution.cosine_similarity([1, 2, 3], [10, 20, 30]), 1.0)


@case()
def general_angle(solution):
    check.value(solution.cosine_similarity([1, 1], [1, 0]), 2 ** -0.5)


@case(check_type="stability")
def never_above_one(solution):
    v = [5.4, 8.5, 2.4]
    check.bounded(solution.cosine_similarity(v, v), -1.0, 1.0)


@case(check_type="shape")
def returns_a_single_number(solution):
    check.shape(solution.cosine_similarity(np.ones(3), np.arange(1.0, 4.0)), ())


@case(check_type="edge")
def zero_vector_raises(solution):
    check.raises(lambda: solution.cosine_similarity([0, 0], [1, 2]), ValueError)


@case(check_type="edge")
def mismatched_lengths_raise(solution):
    check.raises(lambda: solution.cosine_similarity([1, 2, 3], [1, 2]), ValueError)
