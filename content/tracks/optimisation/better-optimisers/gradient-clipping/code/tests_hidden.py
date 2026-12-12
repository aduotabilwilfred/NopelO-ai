import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    check.value(solution.clip_by_norm([6, 8], 5.0), [3.0, 4.0])


@case()
def exactly_at_the_limit_is_unchanged(solution):
    check.value(solution.clip_by_norm([3, 4], 5.0), [3.0, 4.0])


@case()
def a_zero_gradient_stays_zero(solution):
    out = solution.clip_by_norm(np.zeros(3), 1.0)
    check.finite(out)
    check.value(out, [0, 0, 0])


@case()
def a_matrix_uses_one_overall_norm(solution):
    check.value(solution.clip_by_norm([[3.0, 0.0], [0.0, 4.0]], 2.5), [[1.5, 0.0], [0.0, 2.0]])


@case()
def the_direction_is_kept(solution):
    g = np.array([1.0, -2.0, 2.0])
    out = solution.clip_by_norm(g, 1.0)
    check.value(out * 3, g)
    check.value(np.linalg.norm(out), 1.0)


@case()
def the_input_is_not_changed(solution):
    g = np.array([30.0, 40.0])
    solution.clip_by_norm(g, 1.0)
    check.value(g, [30.0, 40.0])


@case(check_type="shape")
def keeps_the_shape(solution):
    check.shape(solution.clip_by_norm(np.ones((2, 3, 4)), 1.0), (2, 3, 4))


@case(check_type="edge")
def zero_limit_raises(solution):
    check.raises(lambda: solution.clip_by_norm([1.0, 2.0], 0.0), ValueError)


@case(check_type="edge")
def negative_limit_raises(solution):
    check.raises(lambda: solution.clip_by_norm([1.0, 2.0], -1.0), ValueError)
