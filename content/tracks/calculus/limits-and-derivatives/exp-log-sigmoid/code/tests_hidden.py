import numpy as np
from nopelo_testing import case, check


@case()
def symmetric_around_zero(solution):
    check.value(solution.sigmoid_grad(-3), solution.sigmoid_grad(3))
    check.value(solution.sigmoid_grad(-3), 0.04517665973091214)


@case()
def array_input(solution):
    check.value(solution.sigmoid_grad(np.array([0.0, 2.0, -2.0])), [0.25, 0.10499358540350652, 0.10499358540350652])


@case()
def huge_positive_input(solution):
    check.finite(solution.sigmoid_grad(1000.0))
    check.value(solution.sigmoid_grad(1000.0), 0, atol=1e-12)


@case()
def huge_negative_input(solution):
    check.finite(solution.sigmoid_grad(-1000.0))
    check.value(solution.sigmoid_grad(-1000.0), 0, atol=1e-12)


@case()
def never_above_a_quarter(solution):
    out = solution.sigmoid_grad(np.linspace(-10, 10, 101))
    check.bounded(out, 0, 0.25 + 1e-12)


@case(check_type="shape")
def keeps_the_shape(solution):
    check.shape(solution.sigmoid_grad(np.zeros((3, 4))), (3, 4))
