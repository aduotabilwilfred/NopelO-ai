import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    w, kv = solution.serving_memory_gb(7, 2, 32, 8, 128, 4096, 16)
    check.value([w, kv], [14.0, 8.589934592])
