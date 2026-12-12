import numpy as np
from nopelo_testing import case, check


@case()
def two_heads_share_one_kv_head(solution):
    out = solution.grouped_query_attention(np.zeros((2, 1)), np.array([[[1.0], [1.0]]]), np.array([[[2.0], [4.0]]]))
    check.value(out, [[3.0], [3.0]])
