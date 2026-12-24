import numpy as np


def verify_draft(p, q, draft, rng):
    p, q = np.asarray(p, dtype=float), np.asarray(q, dtype=float)
    out = []
    for t, x in enumerate(draft):
        if rng.random() * q[t][x] < p[t][x]:
            out.append(int(x))
            continue
        rest = np.maximum(0.0, p[t] - q[t])
        out.append(int(rng.choice(rest.size, p=rest / rest.sum())))
        return np.array(out, dtype=int)
    last = p[len(out)]
    out.append(int(rng.choice(last.size, p=last / last.sum())))
    return np.array(out, dtype=int)
