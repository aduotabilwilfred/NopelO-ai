import numpy as np


import numpy as np


def beam_search(logp, start, steps, beam_width):
    logp = np.asarray(logp, dtype=float)
    if logp.ndim != 2 or logp.shape[0] != logp.shape[1]:
        raise ValueError("logp must be a square (V, V) table of next-token log-probabilities")
    V = logp.shape[0]
    if int(start) != start or not (0 <= start < V):
        raise ValueError("start must be a valid token id")
    if int(steps) != steps or steps < 1 or int(beam_width) != beam_width or beam_width < 1:
        raise ValueError("steps and beam_width must be positive integers")
    beams = [(0.0, [int(start)])]
    for _ in range(int(steps)):
        candidates = []
        for score, seq in beams:
            for tok in range(V):
                candidates.append((score * logp[seq[-1], tok] if score != 0.0 else logp[seq[-1], tok], seq + [tok]))
        candidates.sort(key=lambda c: -c[0])
        beams = candidates[:int(beam_width)]
    return np.array(beams[0][1], dtype=int)
