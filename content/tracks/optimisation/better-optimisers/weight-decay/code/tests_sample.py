import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    loss, grad = solution.ridge_loss_and_grad(np.array([1.0, 2.0]), np.eye(2), np.array([1.0, 1.0]), 0.5)
    check.value(loss, 3.0)
    check.value(grad, [1.0, 3.0])


@case()
def zero_lambda_is_plain_least_squares(solution):
    loss, grad = solution.ridge_loss_and_grad(np.zeros(2), np.eye(2), np.array([1.0, 1.0]), 0.0)
    check.value(loss, 1.0)
    check.value(grad, [-1.0, -1.0])
