import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    check.value(solution.normalise_image(np.array([[[0], [255]]]), [0.5], [0.5]), [[[-1.0, 1.0]]])
