import numpy as np
from nopelo_testing import case, check


@case()
def a_point_on_a_plane_is_zero_for_that_bit(solution):
    check.value(solution.hash_codes([[0, 5]], [[1, 0], [0, 1]]), [2])


@case()
def first_plane_is_the_lowest_bit(solution):
    check.value(solution.hash_codes([[1, -1]], [[1, 0], [0, 1]]), [1])
    check.value(solution.hash_codes([[-1, 1]], [[1, 0], [0, 1]]), [2])


@case()
def opposite_vectors_get_complementary_codes(solution):
    planes = np.random.default_rng(0).normal(size=(6, 4))
    x = np.random.default_rng(1).normal(size=(5, 4))
    a = solution.hash_codes(x, planes)
    b = solution.hash_codes(-x, planes)
    check.value(a + b, np.full(5, 63))


@case()
def scaling_a_vector_keeps_its_code(solution):
    planes = np.random.default_rng(2).normal(size=(8, 3))
    x = np.random.default_rng(3).normal(size=(10, 3))
    check.value(solution.hash_codes(x * 7.5, planes), solution.hash_codes(x, planes))


@case()
def matches_a_reference(solution):
    planes = np.random.default_rng(4).normal(size=(10, 5))
    x = np.random.default_rng(5).normal(size=(30, 5))
    ref = [sum(int(np.dot(v, p) > 0) << j for j, p in enumerate(planes)) for v in x]
    check.value(solution.hash_codes(x, planes), ref)


@case(check_type="shape")
def one_code_per_vector(solution):
    check.shape(solution.hash_codes(np.ones((7, 3)), np.ones((4, 3))), (7,))


@case(check_type="edge")
def many_bits_do_not_overflow(solution):
    planes = np.ones((30, 2))
    check.value(solution.hash_codes([[1, 1]], planes), [2 ** 30 - 1])


@case(check_type="edge")
def dimension_mismatch_raises(solution):
    check.raises(lambda: solution.hash_codes(np.ones((2, 3)), np.ones((2, 4))), ValueError)


@case(check_type="edge")
def too_many_planes_raise(solution):
    check.raises(lambda: solution.hash_codes(np.ones((2, 3)), np.ones((31, 3))), ValueError)
