import numpy as np
from nopelo_testing import case, check


@case()
def first_step_has_size_lr(solution):
    p = {"b": np.array([1.0, 1.0])}
    solution.adamw_step(p, {"b": np.array([0.5, -20.0])}, {}, 0.1)
    check.value(p["b"], [0.9, 1.1], atol=1e-6)


@case()
def only_matrices_decay(solution):
    p = {"w": np.ones((1, 1)), "b": np.ones(1)}
    solution.adamw_step(p, {"w": np.zeros((1, 1)), "b": np.zeros(1)}, {}, 0.1, weight_decay=0.5)
    check.value([p["w"][0, 0], p["b"][0]], [0.95, 1.0])
