import numpy as np
from nopelo_testing import case, check


@case()
def one_right_answer_in_four(solution):
    check.value(solution.group_advantages([1, 0, 0, 0]), [np.sqrt(3), -1 / np.sqrt(3), -1 / np.sqrt(3), -1 / np.sqrt(3)])


@case()
def the_kl_term_alone(solution):
    z = np.zeros((2, 1))
    check.value(solution.grpo_loss(z, z, z + np.log(2), [1, 1], np.ones((2, 1)), beta=1.0), 1 - np.log(2))
