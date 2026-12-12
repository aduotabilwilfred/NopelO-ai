import numpy as np
from nopelo_testing import case, check


@case()
def every_parameter_moves_about_lr(solution):
    x, s = solution.rmsprop_step(np.zeros(2), np.array([100.0, 0.01]), np.zeros(2), lr=0.1, beta=0.0)
    check.value(x, [-0.1, -0.1], rtol=1e-4)


@case()
def large_past_gradients_shrink_the_step(solution):
    fresh, _ = solution.rmsprop_step(0.0, 1.0, 0.0, lr=0.1)
    seasoned, _ = solution.rmsprop_step(0.0, 1.0, 25.0, lr=0.1)
    check.value(abs(seasoned) < abs(fresh), True)


@case()
def second_step_uses_the_stored_average(solution):
    x, s = solution.rmsprop_step(1.0, 2.0, 0.0)
    x2, s2 = solution.rmsprop_step(x, 1.0, s)
    check.value(s2, 0.9 * 0.4 + 0.1 * 1.0)
    check.value(x2, x - 0.01 * 1.0 / (np.sqrt(0.46) + 1e-8))


@case()
def array_input(solution):
    x, s = solution.rmsprop_step(np.array([1.0, -1.0]), np.array([2.0, -2.0]), np.zeros(2))
    check.value(x, [0.9683772233983162, -0.9683772233983162])
    check.value(s, [0.4, 0.4])


@case()
def inputs_are_not_changed(solution):
    x, g, s = np.array([1.0, 2.0]), np.array([0.5, 0.5]), np.array([0.1, 0.1])
    solution.rmsprop_step(x, g, s)
    check.value(x, [1.0, 2.0])
    check.value(s, [0.1, 0.1])


@case(check_type="shape")
def keeps_the_shape(solution):
    x, s = solution.rmsprop_step(np.ones((2, 3)), np.ones((2, 3)), np.zeros((2, 3)))
    check.shape(x, (2, 3))
    check.shape(s, (2, 3))
