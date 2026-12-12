import numpy as np
from nopelo_testing import case, check


@case()
def three_inputs(solution):
    f = lambda v: v[0] * v[1] + v[2] ** 2
    check.value(solution.partial(f, [1, 2, 3], 2), 6)
    check.value(solution.partial(f, [1, 2, 3], 0), 2)


@case()
def uses_the_given_step(solution):
    # Central difference of x^3 at 1 with h = 0.1 is exactly 3.01.
    check.value(solution.partial(lambda v: v[0] ** 3, [1], 0, h=0.1), 3.01)


@case()
def other_inputs_do_not_matter_for_this_one(solution):
    check.value(solution.partial(lambda v: v[0] ** 2 + 100 * v[1], [3, 5], 0), 6)


@case()
def input_is_not_changed(solution):
    p = np.array([2.0, 3.0])
    solution.partial(lambda v: v[0] * v[1], p, 1)
    check.value(p, [2, 3])


@case(check_type="shape")
def returns_one_number(solution):
    check.shape(solution.partial(lambda v: v[0], [1.0, 2.0], 0), ())


@case(check_type="edge")
def index_too_big_raises(solution):
    check.raises(lambda: solution.partial(lambda v: v[0], [1.0, 2.0], 2), ValueError)


@case(check_type="edge")
def negative_index_raises(solution):
    check.raises(lambda: solution.partial(lambda v: v[0], [1.0, 2.0], -1), ValueError)
