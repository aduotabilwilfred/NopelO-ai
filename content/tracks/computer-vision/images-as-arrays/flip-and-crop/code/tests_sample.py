import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    img = np.arange(9).reshape(1, 3, 3)
    check.value(solution.flip_and_crop(img, True, 0, 1, 2), [[[2, 1], [5, 4]]])
