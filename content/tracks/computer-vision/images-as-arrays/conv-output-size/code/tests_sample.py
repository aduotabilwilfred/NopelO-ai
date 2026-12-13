import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_examples(solution):
    check.value(solution.conv_output_size(28, 3), 26)
    check.value(solution.conv_output_size(28, 3, stride=2, pad=1), 14)
