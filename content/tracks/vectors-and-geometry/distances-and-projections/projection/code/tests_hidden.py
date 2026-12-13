import numpy as np
from nopelo_testing import case, check


@case()
def the_length_of_b_does_not_matter(solution):
    a = np.array([1.0, 2.0, 3.0]); b = np.array([1.0, 1.0, 0.0])
    check.value(solution.project_onto(a, b), solution.project_onto(a, 5.0 * b))
    check.value(solution.project_onto(a, b), [1.5, 1.5, 0.0])


@case()
def the_remainder_is_perpendicular(solution):
    rng = np.random.default_rng(0)
    a = rng.normal(size=5); b = rng.normal(size=5)
    check.value((a - solution.project_onto(a, b)) @ b, 0.0, atol=1e-9)


@case()
def a_vector_along_b_is_unchanged(solution):
    b = np.array([1.0, -2.0, 3.0])
    check.value(solution.project_onto(2.5 * b, b), 2.5 * b)


@case()
def a_perpendicular_vector_projects_to_zero(solution):
    check.value(solution.project_onto(np.array([0.0, 3.0]), np.array([2.0, 0.0])), [0.0, 0.0])


@case()
def an_opposite_direction_gives_a_negative_multiple(solution):
    check.value(solution.project_onto(np.array([-2.0, 0.0]), np.array([1.0, 0.0])), [-2.0, 0.0])


@case()
def projecting_a_onto_b_is_not_projecting_b_onto_a(solution):
    a = np.array([2.0, 0.0]); b = np.array([1.0, 1.0])
    check.value(solution.project_onto(a, b), [1.0, 1.0])


@case(check_type="shape")
def the_result_is_a_vector(solution):
    check.shape(solution.project_onto(np.ones(4), np.arange(1.0, 5.0)), (4,))


@case()
def the_inputs_are_not_changed(solution):
    a = np.array([1.0, 2.0]); b = np.array([3.0, 4.0])
    solution.project_onto(a, b)
    check.value(a, [1, 2])
    check.value(b, [3, 4])


@case(check_type="edge")
def the_zero_vector_raises(solution):
    check.raises(lambda: solution.project_onto(np.array([1.0, 2.0]), np.zeros(2)), ValueError)


@case(check_type="edge")
def a_length_one_b_does_not_broadcast(solution):
    check.raises(lambda: solution.project_onto(np.array([1.0, 2.0, 3.0]), np.array([2.0])), ValueError)
