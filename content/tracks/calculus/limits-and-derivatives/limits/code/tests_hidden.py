import numpy as np
from nopelo_testing import case, check


@case()
def smooth_function(solution):
    check.value(solution.limit_at(lambda x: x ** 2 + 3, 2), 7, rtol=1e-4)


@case()
def sinc_at_zero(solution):
    check.value(solution.limit_at(lambda x: np.sin(x) / x, 0), 1, rtol=1e-4)


@case()
def one_over_x_has_no_limit(solution):
    check.value(solution.limit_at(lambda x: 1 / x, 0) is None, True)


@case()
def blow_up_from_both_sides(solution):
    check.value(solution.limit_at(lambda x: 1 / x ** 2, 0) is None, True)


@case()
def never_evaluates_the_point(solution):
    def f(x):
        if x == 1:
            raise ZeroDivisionError("f(1) is not defined")
        return (x ** 2 - 1) / (x - 1)
    check.value(solution.limit_at(f, 1), 2, rtol=1e-4)


@case()
def log_blows_up_on_the_left(solution):
    check.value(solution.limit_at(lambda x: np.log(x), 0) is None, True)


@case(check_type="shape")
def returns_a_float(solution):
    check.shape(solution.limit_at(lambda x: 2 * x, 1), ())
