import numpy as np
from nopelo_testing import case, check


@case()
def a_uniform_model(solution):
    loss, ppl = solution.lm_loss(np.zeros((3, 4)), np.array([2, 0, 3]))
    check.value(loss, 1.3862943611198906)
    check.value(ppl, 4.0)


@case()
def a_confident_correct_model(solution):
    logits = np.array([[0.0, 10.0], [10.0, 0.0], [0.0, 0.0]])
    loss, ppl = solution.lm_loss(logits, np.array([0, 1, 0]))
    check.value(loss, 4.5398899216870535e-05, rtol=1e-3)
