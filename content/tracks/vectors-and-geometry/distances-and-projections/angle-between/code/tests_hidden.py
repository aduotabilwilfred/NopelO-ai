import numpy as np
from nopelo_testing import case, check


@case()
def a_forty_five_degree_angle(solution):
    check.value(solution.angle_between(np.array([1.0, 0.0]), np.array([2.0, 2.0])), np.pi / 4)


@case()
def opposite_vectors_make_a_straight_angle(solution):
    check.value(solution.angle_between(np.array([1.0, 0.0]), np.array([-3.0, 0.0])), np.pi)


@case()
def an_obtuse_angle_stays_obtuse(solution):
    check.value(solution.angle_between(np.array([1.0, 0.0]), np.array([-1.0, 1.0])), 3 * np.pi / 4)


@case()
def the_length_does_not_matter(solution):
    a = np.array([1.0, 2.0, 2.0]); b = np.array([2.0, -1.0, 0.5])
    check.value(solution.angle_between(a, b), solution.angle_between(10 * a, 0.1 * b))


@case(check_type="edge")
def a_vector_and_itself_never_gives_nan(solution):
    v = np.array([1.0, 0.4, 0.5])
    out = solution.angle_between(v, v)
    check.finite(np.array([out]))
    check.value(out, 0.0, atol=1e-6)


@case()
def it_is_symmetric(solution):
    a = np.array([1.0, 2.0, 3.0]); b = np.array([-2.0, 0.0, 1.0])
    check.value(solution.angle_between(a, b), solution.angle_between(b, a))
    check.value(solution.angle_between(a, b), np.arccos(a @ b / (np.linalg.norm(a) * np.linalg.norm(b))))


@case()
def the_result_is_a_python_float_in_radians(solution):
    out = solution.angle_between(np.array([1.0, 0.0]), np.array([0.0, 1.0]))
    check.value(isinstance(out, float), True)
    check.value(bool(out < 3.2), True)


@case(check_type="edge")
def a_zero_vector_raises(solution):
    check.raises(lambda: solution.angle_between(np.zeros(2), np.array([1.0, 0.0])), ValueError)


@case(check_type="edge")
def different_lengths_raise(solution):
    check.raises(lambda: solution.angle_between(np.array([1.0, 0.0, 0.0]), np.array([1.0])), ValueError)
