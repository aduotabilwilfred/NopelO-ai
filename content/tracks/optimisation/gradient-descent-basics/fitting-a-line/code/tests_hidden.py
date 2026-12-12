import numpy as np
from nopelo_testing import case, check


@case()
def noisy_data_matches_least_squares(solution):
    x = np.array([0.0, 1.0, 2.0, 3.0, 4.0])
    y = np.array([1.2, 2.7, 5.4, 6.6, 9.3])
    check.value(np.array(solution.fit_line(x, y)), np.polyfit(x, y, 1), atol=1e-3)


@case()
def a_falling_line(solution):
    x = np.array([0.0, 1.0, 2.0, 3.0])
    check.value(np.array(solution.fit_line(x, 4 - 1.5 * x)), [-1.5, 4.0], atol=1e-3)


@case()
def a_flat_line(solution):
    check.value(np.array(solution.fit_line([0, 1, 2, 3], [5, 5, 5, 5])), [0.0, 5.0], atol=1e-3)


@case()
def one_step_of_the_worked_example(solution):
    check.value(np.array(solution.fit_line([0, 1, 2], [1, 3, 5], lr=0.1, steps=1)), [0.8667, 0.6], atol=1e-3)


@case()
def custom_rate_and_steps(solution):
    x = np.array([0.0, 1.0, 2.0, 3.0, 4.0])
    check.value(np.array(solution.fit_line(x, 3 * x - 2, lr=0.02, steps=6000)), [3.0, -2.0], atol=1e-3)


@case()
def inputs_are_not_changed(solution):
    x, y = np.array([0.0, 1.0, 2.0]), np.array([1.0, 3.0, 5.0])
    solution.fit_line(x, y, steps=10)
    check.value(x, [0, 1, 2])
    check.value(y, [1, 3, 5])


@case(check_type="shape")
def returns_a_pair(solution):
    check.shape(np.asarray(solution.fit_line([0, 1, 2], [1, 3, 5], steps=3)), (2,))


@case(check_type="edge")
def length_mismatch_raises(solution):
    check.raises(lambda: solution.fit_line([0, 1, 2], [1, 3]), ValueError)


@case(check_type="edge")
def one_point_raises(solution):
    check.raises(lambda: solution.fit_line([1.0], [2.0]), ValueError)
