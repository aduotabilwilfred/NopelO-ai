import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    a = solution.Value(2.0); b = solution.Value(-3.0)
    c = a * b + a
    c.backward()
    check.value(c.data, -4.0)
    check.value([a.grad, b.grad], [-2.0, 2.0])
