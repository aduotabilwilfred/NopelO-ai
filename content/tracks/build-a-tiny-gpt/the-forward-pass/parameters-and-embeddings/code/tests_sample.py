import numpy as np
from nopelo_testing import case, check


@case()
def token_plus_position(solution):
    p = {"tok": np.array([[0.0, 1.0], [2.0, 3.0]]), "pos": np.array([[10.0, 10.0], [20.0, 20.0], [30.0, 30.0]])}
    check.value(solution.embed(p, [[1, 0]]), [[[12.0, 13.0], [20.0, 21.0]]])


@case()
def main_shapes(solution):
    p = solution.init_params(dict(vocab=7, block=5, dim=8, heads=2, layers=1), np.random.default_rng(0))
    check.shape(p["tok"], (7, 8))
    check.shape(p["h0.qkv"], (8, 24))
    check.shape(p["head"], (8, 7))
