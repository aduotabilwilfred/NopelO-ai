import numpy as np
from nopelo_testing import case, check


@case()
def every_view_the_same(solution):
    z = np.ones((3, 2))
    check.value(solution.nt_xent(z, z), np.log(5))


@case()
def one_image_has_nothing_to_confuse(solution):
    check.value(solution.nt_xent([[1.0, 0.0]], [[0.0, 1.0]]), 0.0)
