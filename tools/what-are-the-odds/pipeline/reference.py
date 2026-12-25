"""Reference answers for "What are the odds?", written separately from web/calc.ts.

Standard library only (run with python3 -I). Where the answer is a rational number it is worked out with exact
fractions; where it needs e or a square root, with 60-digit decimals. Nothing here shares code or method of
calculation with calc.ts: tails are plain sums of terms, quantiles are found by bisection on those sums.

Writes the test vectors used by web/calc.test.ts:  python3 -I reference.py > reference-vectors.json
"""
from fractions import Fraction as F
from decimal import Decimal as D, getcontext
import json
import math
import sys

getcontext().prec = 60
C = math.comb
Z = {90: D("1.6448536269514722"), 95: D("1.959963984540054"), 99: D("2.5758293035489004")}


def fr(x):
    """A number as typed (int, or a decimal string) -> exact fraction."""
    return x if isinstance(x, F) else F(str(x))


def dec(x):
    x = fr(x)
    return D(x.numerator) / D(x.denominator)


# ---------- Binomial, exact ----------
def binom_pmf(k, n, p):
    p = fr(p)
    return C(n, k) * p ** k * (1 - p) ** (n - k)


def binom_at_least(k, n, p):
    return sum(binom_pmf(i, n, p) for i in range(max(k, 0), n + 1))


def binom_at_most(k, n, p):
    return sum(binom_pmf(i, n, p) for i in range(0, min(k, n) + 1))


def binom_as_far(k, n, p):
    """Chance of a count at least as far from the average n*p as k is, in either direction."""
    p = fr(p)
    gap = abs(k - n * p)
    return sum(binom_pmf(j, n, p) for j in range(n + 1) if abs(j - n * p) >= gap)


def none_limit(n, level):
    """Classical one-sided limit after none in n: the rate at which seeing none has a chance of 1 - level."""
    return 1 - ((1 - D(level) / 100).ln() / D(n)).exp()


def at_least_once(p, n):
    return 1 - (1 - fr(p)) ** n


def tries_for(target, p):
    """Fewest tries n so that the chance of at least once is >= target."""
    n = 1
    while at_least_once(p, n) < fr(target):
        n += 1
    return n


def tries_for_at_least(k, target, p):
    """Fewest tries n so that the chance of k or more is >= target."""
    n = k
    while binom_at_least(k, n, p) < fr(target):
        n += 1
    return n


# ---------- Beta with whole-number parameters, via binomial sums in decimals ----------
def beta_cdf(x, a, b):
    """P(Beta(a, b) <= x) = P(Binomial(a + b - 1, x) >= a), a and b whole numbers >= 1."""
    x = D(x)
    if x <= 0:
        return D(0)
    if x >= 1:
        return D(1)
    n = a + b - 1
    return sum(D(C(n, i)) * x ** i * (1 - x) ** (n - i) for i in range(a, n + 1))


def beta_inv(p, a, b):
    lo, hi = D(0), D(1)
    for _ in range(150):
        m = (lo + hi) / 2
        if beta_cdf(m, a, b) < D(p):
            lo = m
        else:
            hi = m
    return (lo + hi) / 2


def rate_from_count(k, n, level):
    """Flat start, so the rate after k in n is Beta(k + 1, n - k + 1). Middle `level`% range; with none (or all)
    seen the range starts at the end itself and the whole tail is cut from the other side."""
    a, b = k + 1, n - k + 1
    t = (D(1) - D(level) / 100) / 2
    if k == 0:
        lo, hi = D(0), beta_inv(D(level) / 100, a, b)
    elif k == n:
        lo, hi = beta_inv(1 - D(level) / 100, a, b), D(1)
    else:
        lo, hi = beta_inv(t, a, b), beta_inv(1 - t, a, b)
    return {"a": a, "b": b, "mean": F(a, a + b), "observed": F(k, n), "lo": lo, "hi": hi}


def wilson(k, n, level):
    z, p, n_ = Z[level], D(k) / D(n), D(n)
    q = z * z / n_
    centre = p + q / 2
    half = z * (p * (1 - p) / n_ + q / (4 * n_)).sqrt()
    return max(D(0), (centre - half) / (1 + q)), min(D(1), (centre + half) / (1 + q))


def beta_fn(a, b):
    """Beta function for whole numbers, exact."""
    return F(math.factorial(a - 1) * math.factorial(b - 1), math.factorial(a + b - 1))


def beta_binom_pmf(j, m, a, b):
    """Chance of j in the next m tries when the rate is Beta(a, b)."""
    return C(m, j) * beta_fn(a + j, b + m - j) / beta_fn(a, b)


def beta_binom_at_least(j, m, a, b):
    return sum(beta_binom_pmf(i, m, a, b) for i in range(max(j, 0), m + 1))


# ---------- Two groups ----------
def prob_a_higher(k1, n1, k2, n2):
    """P(rate A > rate B), independent flat-start betas. Integrating A's density against B's cumulative
    distribution (a binomial sum) term by term gives a beta-binomial tail: with m = n2 + 1,
    P(A > B) = P(BetaBinomial(m; k1 + 1, n1 - k1 + 1) >= k2 + 1)."""
    return beta_binom_at_least(k2 + 1, n2 + 1, k1 + 1, n1 - k1 + 1)


def poly_mul(p, q):
    r = [F(0)] * (len(p) + len(q) - 1)
    for i, x in enumerate(p):
        if x:
            for j, y in enumerate(q):
                r[i + j] += x * y
    return r


def poly_pow(p, n):
    r = [F(1)]
    for _ in range(n):
        r = poly_mul(r, p)
    return r


def poly_add(p, q):
    n = max(len(p), len(q))
    return [(p[i] if i < len(p) else 0) + (q[i] if i < len(q) else 0) for i in range(n)]


def poly_int(p, lo, hi):
    """Exact integral of the polynomial p from lo to hi."""
    return sum(c * (hi ** (i + 1) - lo ** (i + 1)) / (i + 1) for i, c in enumerate(p))


def beta_pdf_poly(a, b):
    """Density of Beta(a, b) as a polynomial in y."""
    return [c / beta_fn(a, b) for c in poly_mul(poly_pow([F(0), F(1)], a - 1), poly_pow([F(1), F(-1)], b - 1))]


def beta_cdf_shifted_poly(a, b, d):
    """Cumulative distribution of Beta(a, b) at (y + d), as a polynomial in y (valid where 0 <= y + d <= 1)."""
    n = a + b - 1
    total = [F(0)]
    for i in range(a, n + 1):
        term = poly_mul(poly_pow([d, F(1)], i), poly_pow([1 - d, F(-1)], n - i))
        total = poly_add(total, [C(n, i) * c for c in term])
    return total


def diff_cdf(d, k1, n1, k2, n2):
    """P(rate A - rate B <= d), exact for a rational d: the integral over y of B's density times A's cumulative
    distribution at y + d. A's cumulative distribution is 0 below 0 and 1 above 1."""
    d = fr(d)
    a1, b1, a2, b2 = k1 + 1, n1 - k1 + 1, k2 + 1, n2 - k2 + 1
    fb = beta_pdf_poly(a2, b2)
    lo, hi = max(F(0), -d), min(F(1), 1 - d)      # where 0 <= y + d <= 1
    total = F(0)
    if hi > lo:
        total += poly_int(poly_mul(fb, beta_cdf_shifted_poly(a1, b1, d)), lo, hi)
    if 1 - d < 1:                                   # y + d > 1: A's cumulative distribution is 1
        total += poly_int(fb, max(F(0), 1 - d), F(1))
    return total


def diff_inv(p, k1, n1, k2, n2):
    lo, hi = F(-1), F(1)
    for _ in range(46):
        m = (lo + hi) / 2
        if diff_cdf(m, k1, n1, k2, n2) < fr(p):
            lo = m
        else:
            hi = m
    return (lo + hi) / 2


# ---------- Poisson and gamma, 60-digit decimals ----------
def pois_pmf(k, mu):
    mu = dec(mu)
    if mu == 0:
        return D(1) if k == 0 else D(0)
    return (-mu).exp() * mu ** k / D(math.factorial(k))


def pois_at_most(k, mu):
    return sum(pois_pmf(i, mu) for i in range(0, k + 1))


def pois_at_least(k, mu):
    return 1 - pois_at_most(k - 1, mu) if k > 0 else D(1)


def gamma_cdf(x, shape, rate):
    """P(Gamma(shape, rate) <= x) = P(Poisson(rate * x) >= shape), shape a whole number >= 1."""
    x = D(x)
    if x <= 0:
        return D(0)
    mu = dec(rate) * x
    return 1 - sum((-mu).exp() * mu ** i / D(math.factorial(i)) for i in range(shape))


def gamma_inv(p, shape, rate):
    lo, hi = D(0), D(1)
    while gamma_cdf(hi, shape, rate) < D(p):
        hi *= 2
    for _ in range(170):
        m = (lo + hi) / 2
        if gamma_cdf(m, shape, rate) < D(p):
            lo = m
        else:
            hi = m
    return (lo + hi) / 2


def rate_over_time(k, T, level):
    """Flat start on the rate, so after k events in time T it is Gamma(k + 1, rate T)."""
    t = (D(1) - D(level) / 100) / 2
    if k == 0:
        lo, hi = D(0), gamma_inv(D(level) / 100, 1, T)
    else:
        lo, hi = gamma_inv(t, k + 1, T), gamma_inv(1 - t, k + 1, T)
    # the classical "exact" range: lower end from Gamma(k), upper end from Gamma(k + 1)
    ex_lo = D(0) if k == 0 else gamma_inv(t, k, T)
    ex_hi = gamma_inv(1 - t, k + 1, T)
    return {"mean": F(k + 1) / fr(T), "observed": F(k) / fr(T), "lo": lo, "hi": hi, "exactLo": ex_lo, "exactHi": ex_hi}


def next_period_pmf(j, k, T, t):
    """Chance of j events in a coming stretch of length t, after k in T: negative binomial with r = k + 1."""
    T, t, r = fr(T), fr(t), k + 1
    return C(j + r - 1, j) * (T / (T + t)) ** r * (t / (T + t)) ** j


def next_period_at_most(j, k, T, t):
    return sum(next_period_pmf(i, k, T, t) for i in range(0, j + 1))


def next_period_range(k, T, t, level):
    """lo = smallest j with P(N <= j) >= tail, hi = smallest j with P(N <= j) >= 1 - tail."""
    tail = (1 - F(level, 100)) / 2
    j, acc, lo = 0, F(0), None
    while True:
        acc += next_period_pmf(j, k, T, t)
        if lo is None and acc >= tail:
            lo = j
        if acc >= 1 - tail:
            return lo, j
        j += 1


# ---------- Streaks, exact ----------
def streak(n, r, p, kind):
    """Chance of at least one run of r or more in a row within n tries. kind 'success': runs of successes;
    'either': runs of successes or of failures. Walks every try, tracking the current run."""
    p = fr(p)
    q = 1 - p
    if kind == "success":
        state = [F(0)] * r           # state[i] = chance the current run of successes is i, no streak yet
        state[0] = F(1)
        for _ in range(n):
            new = [F(0)] * r
            new[0] = q * sum(state)
            for i in range(r - 1):
                new[i + 1] = p * state[i]
            state = new               # mass leaving state[r-1] by a success has made the streak
        return 1 - sum(state)
    if r == 1:
        return F(1) if n >= 1 else F(0)
    s = [F(0)] * r                    # s[i] = current run is i successes (i >= 1)
    f = [F(0)] * r                    # f[i] = current run is i failures
    start = F(1)
    for _ in range(n):
        ns, nf = [F(0)] * r, [F(0)] * r
        ns[1] = p * (start + sum(f))
        nf[1] = q * (start + sum(s))
        for i in range(1, r - 1):
            ns[i + 1] = p * s[i]
            nf[i + 1] = q * f[i]
        s, f, start = ns, nf, F(0)
    return 1 - (start + sum(s) + sum(f))


def streak_wait(r, p):
    """Average number of tries until the first run of r successes: (p^-r - 1) / (1 - p)."""
    p = fr(p)
    return (p ** -r - 1) / (1 - p)


# ---------- Several different chances, exact ----------
def several(ps):
    ps = [fr(p) for p in ps]
    dist = [F(1)]
    for p in ps:
        dist = poly_add([x * (1 - p) for x in dist] + [F(0)], [F(0)] + [x * p for x in dist])
    m = len(ps)
    return {
        "all": math.prod(ps), "none": math.prod(1 - p for p in ps), "any": 1 - math.prod(1 - p for p in ps),
        "mean": sum(ps), "dist": dist,
        "allLo": max(F(0), sum(ps) - (m - 1)), "allHi": min(ps), "anyLo": max(ps), "anyHi": min(F(1), sum(ps)),
    }


# ---------- Drawing without putting back, exact ----------
def hyper_pmf(k, N, K, n):
    if k < max(0, n - (N - K)) or k > min(n, K):
        return F(0)
    return F(C(K, k) * C(N - K, n - k), C(N, n))


def hyper_at_least(k, N, K, n):
    return sum(hyper_pmf(i, N, K, n) for i in range(max(k, 0), min(n, K) + 1))


def hyper_at_most(k, N, K, n):
    return sum(hyper_pmf(i, N, K, n) for i in range(0, min(k, n, K) + 1))


# ---------- Shared values (birthdays), exact ----------
def shared(n, d):
    if n > d:
        return F(1)
    r = F(1)
    for i in range(n):
        r *= F(d - i, d)
    return 1 - r


def shared_mine(n, d):
    return 1 - F(d - 1, d) ** n


def people_for(target, d):
    n = 1
    while shared(n, d) < fr(target):
        n += 1
    return n


# ---------- Clues ----------
def bayes(prior, clues):
    t, f = fr(prior), 1 - fr(prior)
    for a, b in clues:
        t *= fr(a)
        f *= fr(b)
    return t, f, (t / (t + f) if t + f else None)


def causes(weights, likes):
    w = [fr(x) for x in weights]
    joint = []
    for i, wi in enumerate(w):
        x = wi
        for clue in likes:
            x *= fr(clue[i])
        joint.append(x)
    s = sum(joint)
    return [x / s for x in joint] if s else None


def break_even_false_alarm(prior, hit, target):
    p, s, t = fr(prior), fr(hit), fr(target)
    return p * s * (1 - t) / (t * (1 - p))


# ---------- Risk and odds ----------
def risk_from_odds_ratio(r0, odds_ratio):
    r0, o = fr(r0), fr(odds_ratio)
    return o * r0 / (1 - r0 + o * r0)


def expected(outcomes):
    mean = sum(fr(v) * fr(p) for v, p in outcomes)
    var = sum(fr(p) * (fr(v) - mean) ** 2 for v, p in outcomes)
    return mean, var


# ---------- Vectors ----------
V = []


def num(x):
    if x is None:
        return None
    if isinstance(x, dict):
        return {k: num(v) for k, v in x.items()}
    if isinstance(x, (list, tuple)):
        return [num(v) for v in x]
    if isinstance(x, F):
        return int(x) if x.denominator == 1 and abs(x) < 2 ** 53 else float(x)
    if isinstance(x, D):
        return float(x)
    return x


def add(fn, args, want, rel=1e-9, abs_=1e-13, note=None):
    want = num(want)
    v = {"fn": fn, "args": args, "want": want, "rel": rel, "abs": abs_}
    if note:
        v["note"] = note
    V.append(v)


def build():
    # clues
    for prior, clues in [(0.02, [[0.9, 0.1]]), (0.02, [[0.9, 0.1], [0.8, 0.05]]), (0.01, [[0.9, 0.09]]),
                         (0.001, [[0.99, 0.01]]), (0.5, [[0.5, 0.5]]), (0.3, [[0.1, 0.9]]),
                         (0.02, [[0.9, 0.1], [0.2, 0.95]]), (0.000001, [[1, 0.000001]]), (0, [[0.9, 0.1]]),
                         (1, [[0.9, 0.1]]), (0.2, [[0, 0.3]]), (0.2, [[0.4, 0]]), (0.008, [[0.9, 0.07]]),
                         (0.1, [[0.75, 0.25], [0.75, 0.25], [0.75, 0.25]])]:
        t, f, post = bayes(prior, clues)
        add("bayes", [prior, clues], {"t": t, "f": f, "post": post})
    add("bayes", [0.3, [[0, 0]]], {"t": 0, "f": 0, "post": None}, note="an observation that can never happen: post is NaN")
    for prior, hit, target in [(0.02, 0.9, 0.5), (0.01, 0.9, 0.5), (0.2, 0.8, 0.9), (0.001, 0.99, 0.5), (0.3, 0.6, 0.5)]:
        add("breakEvenFalseAlarm", [prior, hit, target], break_even_false_alarm(prior, hit, target),
            note="may be above 1, meaning any false-alarm rate keeps the answer above the target")
    for w, likes in [([1, 1, 1], [[0.5, 1, 0]]), ([1, 1, 1], [[0.5, 0.5, 0]]), ([50, 30, 20], [[0.9, 0.2, 0.6]]),
                     ([50, 30, 20], [[0.9, 0.2, 0.6], [0.1, 0.7, 0.5]]), ([0.6, 0.3, 0.1], [[0.01, 0.5, 0.9]]),
                     ([1, 2], [[0.3, 0.3]]), ([5, 0, 3, 2], [[0.2, 0.9, 0.4, 0]]),
                     ([70, 25, 5], [[0.05, 0.6, 0.95], [0.5, 0.5, 0.5], [0.9, 0.3, 0.1]])]:
        add("causes", [w, likes], causes(w, likes))
    add("causes", [[1, 1], [[0, 0]]], None, note="nothing explains it: every share is NaN")

    # binomial
    for k, n, p in [(0, 10, 0.5), (3, 10, 0.5), (8, 10, 0.5), (10, 10, 0.5), (1, 100, 0.01), (0, 100, 0.01),
                    (5, 100, 0.01), (8, 10, 0.7), (60, 100, 0.5), (0, 20, 0.05), (2, 20, 0.05), (15, 20, 0.9),
                    (0, 5, 0), (0, 5, 1), (5, 5, 1), (3, 1000, 0.002), (520, 1000, 0.5), (1, 1, 0.3),
                    (30, 400, 0.05), (250, 2000, 0.1), (7, 12, 0.25)]:
        add("binomPmf", [k, n, p], binom_pmf(k, n, p))
        add("binomAtLeast", [k, n, p], binom_at_least(k, n, p))
        add("binomAtMost", [k, n, p], binom_at_most(k, n, p))
    for k, n, p in [(8, 10, 0.5), (2, 10, 0.5), (5, 10, 0.5), (60, 100, 0.5), (14, 20, 0.5), (9, 25, 0.2), (0, 25, 0.2), (1, 25, 0.2),
                    (10, 25, 0.2), (3, 10, 0.3), (7, 100, 0.03), (0, 100, 0.03), (6, 6, 0.9), (2, 7, 0.25), (55, 100, 0.55), (3, 12, 0.25)]:
        add("binomAsFar", [k, n, p], binom_as_far(k, n, p), note="both directions: every count at least as far from n*p as k is")
    for n in (1, 2, 12, 20, 100, 1000):
        for level in (90, 95, 99):
            add("noneLimit", [n, level], none_limit(n, level), note="1 - (1 - level/100)^(1/n)")
    add("binomAtLeast", [1, 1000000, 0.000001], dec(1) - (1 - dec("0.000001")) ** 1000000)
    for p, n in [(0.01, 100), (0.075, 100), (0.5, 1), (0.000001, 1000), (0.01, 25), (0.05, 20), (1 / 6, 4), (0.3, 0), (0, 50), (1, 3)]:
        pp = F(1, 6) if p == 1 / 6 else fr(p)
        add("atLeastOnce", [p, n], at_least_once(pp, n))
    add("atLeastOnce", [1e-12, 1000000], 1 - (1 - dec("0.000000000001")) ** 1000000, note="tiny chances must not round to 0")
    for target, p in [(0.5, 0.01), (0.95, 0.01), (0.5, 0.5), (0.75, 0.5), (0.9, 0.05), (0.99, 0.2), (0.5, 0.001), (0.875, 0.5), (0.19, 0.1)]:
        add("triesFor", [target, p], tries_for(target, p), rel=0, abs_=0, note="a whole number; 0.875 at 0.5 is exactly 3 and 0.19 at 0.1 is exactly 2")
    for k, target, p in [(2, 0.5, 0.1), (3, 0.9, 0.25), (1, 0.5, 0.01), (5, 0.95, 0.5), (2, 0.8, 0.02)]:
        add("triesForAtLeast", [k, target, p], tries_for_at_least(k, target, p), rel=0, abs_=0)

    # a rate from a count
    for k, n in [(3, 40), (0, 20), (0, 100), (12, 160), (48, 640), (40, 40), (1, 2), (5, 140), (0, 1), (1, 1), (7, 10), (500, 1000), (2, 5)]:
        for level in (90, 95, 99):
            r = rate_from_count(k, n, level)
            add("rateFromCount", [k, n, level], r, rel=1e-8, abs_=1e-10)
            add("wilson", [k, n, level], list(wilson(k, n, level)), rel=1e-9, abs_=1e-12)
        for x in (0.05, 0.1, 0.5):
            add("rateAbove", [k, n, x], 1 - beta_cdf(str(x), k + 1, n - k + 1), rel=1e-8, abs_=1e-12)
    for j, m, k, n in [(1, 10, 3, 40), (1, 100, 0, 20), (0, 5, 2, 5), (3, 20, 12, 160), (1, 1, 7, 10), (2, 50, 0, 100), (10, 10, 40, 40), (1, 365, 1, 2)]:
        a, b = k + 1, n - k + 1
        add("nextTriesPmf", [j, m, k, n], beta_binom_pmf(j, m, a, b))
        add("nextTriesAtLeast", [j, m, k, n], beta_binom_at_least(j, m, a, b))

    # two groups
    for k1, n1, k2, n2 in [(3, 40, 1, 50), (49, 50, 1900, 2000), (9, 10, 85, 100), (0, 10, 0, 10), (5, 10, 5, 10),
                           (6, 25, 3, 20), (10, 10, 0, 10), (30, 100, 20, 100), (1, 1, 0, 1), (48, 50, 940, 1000), (2, 3, 400, 700)]:
        add("probAHigher", [k1, n1, k2, n2], prob_a_higher(k1, n1, k2, n2), rel=1e-7, abs_=1e-10)
    for k1, n1, k2, n2 in [(3, 40, 1, 50), (9, 10, 20, 40), (6, 25, 3, 20), (5, 10, 5, 10), (0, 10, 0, 10), (10, 10, 0, 10), (2, 3, 30, 60)]:
        for d in (-0.2, 0, 0.05, 0.3):
            add("diffCdf", [d, k1, n1, k2, n2], diff_cdf(d, k1, n1, k2, n2), rel=1e-6, abs_=1e-8)
        for level in (90, 95):
            t = (1 - F(level, 100)) / 2
            a1, b1, a2, b2 = k1 + 1, n1 - k1 + 1, k2 + 1, n2 - k2 + 1
            add("compareGroups", [k1, n1, k2, n2, level],
                {"pAHigher": prob_a_higher(k1, n1, k2, n2), "diffMean": F(a1, a1 + b1) - F(a2, a2 + b2),
                 "diffLo": diff_inv(t, k1, n1, k2, n2), "diffHi": diff_inv(1 - t, k1, n1, k2, n2)}, rel=1e-5, abs_=1e-6)

    # counts over time
    for k, T in [(7, 1), (0, 1), (0, 5), (3, 2), (12, 1), (1, 10), (40, 4), (2, 0.5), (100, 1)]:
        for level in (90, 95, 99):
            add("rateOverTime", [k, T, level], rate_over_time(k, T, level), rel=1e-8, abs_=1e-10)
    for k, T, t in [(7, 1, 1), (0, 1, 1), (3, 2, 1), (12, 1, 0.5), (1, 10, 10), (0, 5, 1), (40, 4, 1), (2, 0.5, 2)]:
        for j in (0, 1, 3, 12):
            add("nextPeriodPmf", [j, k, T, t], next_period_pmf(j, k, T, t))
            add("nextPeriodAtLeast", [j, k, T, t], 1 - next_period_at_most(j - 1, k, T, t) if j > 0 else 1)
        for level in (90, 95):
            lo, hi = next_period_range(k, T, t, level)
            add("nextPeriodRange", [k, T, t, level], [lo, hi], rel=0, abs_=0)
        add("nextPeriodMean", [k, T, t], F(k + 1) * fr(t) / fr(T))
    for k, mu in [(0, 2), (2, 2), (5, 2), (0, 0.3), (1, 0.3), (10, 4.5), (0, 0), (3, 0), (20, 10), (150, 120), (0, 30), (1, 0.001)]:
        add("poisPmf", [k, mu], pois_pmf(k, mu))
        add("poisAtLeast", [k, mu], pois_at_least(k, mu))
        add("poisAtMost", [k, mu], pois_at_most(k, mu))

    # streaks
    for n, r, p in [(100, 6, 0.5), (100, 7, 0.5), (20, 5, 0.5), (10, 3, 0.5), (200, 8, 0.52), (5, 5, 0.5), (4, 5, 0.5),
                    (50, 2, 0.1), (300, 10, 0.7), (1, 1, 0.3), (10, 1, 0.3), (82, 4, 0.6), (38, 5, 18 / 37)]:
        pp = F(18, 37) if p == 18 / 37 else fr(p)
        add("streak", [n, r, p, "success"], streak(n, r, pp, "success"), rel=1e-9, abs_=1e-12)
        add("streak", [n, r, p, "either"], streak(n, r, pp, "either"), rel=1e-9, abs_=1e-12)
    for n, r, p in [(2000, 10, 0.5), (5000, 12, 0.5), (1000, 5, 0.2)]:
        add("streak", [n, r, p, "success"], streak(n, r, p, "success"), rel=1e-8, abs_=1e-11)
    for r, p in [(2, 0.5), (6, 0.5), (3, 0.1), (5, 0.9), (1, 0.25)]:
        add("streakWait", [r, p], streak_wait(r, p))

    # several different chances
    for ps in [[0.95] * 6, [0.9, 0.8, 0.7], [0.01, 0.02, 0.03], [0.5], [0.5, 0.5], [1, 0.3], [0, 0.3, 0.6],
               [0.99, 0.98, 0.97, 0.96, 0.95, 0.9, 0.9, 0.85], [0.1, 0.2, 0.3, 0.4], [0.6, 0.7], [0.2] * 12]:
        add("several", [ps], several(ps))

    # drawing without putting back
    for k, N, K, n in [(6, 59, 6, 6), (3, 59, 6, 6), (0, 59, 6, 6), (1, 52, 4, 5), (0, 52, 4, 5), (2, 52, 13, 13),
                       (0, 200, 10, 20), (1, 200, 10, 20), (1, 200, 5, 3), (0, 200, 5, 3), (5, 10, 5, 5), (0, 10, 5, 5),
                       (3, 10, 7, 5), (2, 10, 7, 5), (4, 20, 4, 20), (0, 1000, 0, 10), (7, 50, 6, 6), (2, 100000, 500, 1000),
                       (5, 49, 6, 6)]:
        add("hyperPmf", [k, N, K, n], hyper_pmf(k, N, K, n))
        add("hyperAtLeast", [k, N, K, n], hyper_at_least(k, N, K, n))
        add("hyperAtMost", [k, N, K, n], hyper_at_most(k, N, K, n))

    # shared values
    for n, d in [(23, 365), (22, 365), (2, 365), (1, 365), (0, 365), (366, 365), (365, 365), (50, 365), (120, 10000),
                 (30, 1000000), (5, 2), (1200, 1000000), (70, 365)]:
        add("shared", [n, d], shared(n, d))
        add("sharedMine", [n, d], shared_mine(n, d))
    add("shared", [100000, 1000000000000], dec(1) - math.prod(D(10 ** 12 - i) / D(10 ** 12) for i in range(100000)),
        rel=1e-9, abs_=1e-13, note="large numbers of values")
    for target, d in [(0.5, 365), (0.99, 365), (0.5, 10000), (0.5, 1000000), (0.9, 100), (0.5, 2), (1, 5)]:
        add("peopleFor", [target, d], people_for(target, d), rel=0, abs_=0)
    for n, d in [(23, 365), (120, 10000), (2, 2)]:
        add("expectedPairs", [n, d], F(C(n, 2), d))

    # choices
    for outs in [[[-80, 1]], [[-400, 0.1], [0, 0.9]], [[1000000, 0.000001], [-2, 0.999999]], [[10, 0.5], [-10, 0.5]],
                 [[100, 0.2], [20, 0.5], [-50, 0.3]], [[5, 1]], [[-1200, 0.02], [-150, 0.2], [0, 0.78]]]:
        mean, var = expected(outs)
        add("expected", [outs], {"mean": mean, "sd": dec(var).sqrt(), "min": min(o[0] for o in outs), "max": max(o[0] for o in outs)})
    for (v1, v2), other in [((-400, 0), -80), ((-1200, 0), -95), ((100, -20), 0), ((50, 10), 80)]:
        x = (F(other) - v2) / F(v1 - v2)
        add("breakEvenChance", [v1, v2, other], x, note="the chance of the first outcome at which a two-outcome option has the same average as the other option; outside 0 to 1 means no such chance")

    # risk
    for r0, times in [(0.0001, 2), (0.05, 1.18), (0.2, 0.5), (0.01, 0.75), (0.3, 3), (0.06, 1)]:
        r0f, r1 = fr(r0), fr(r0) * fr(times)
        add("riskChange", [r0, times], {"risk": r1, "difference": r1 - r0f, "numberFor1": (1 / abs(r1 - r0f)) if r1 != r0f else None,
                                         "relative": fr(times) - 1})
    for r0, o in [(0.1, 2), (0.5, 2), (0.01, 3), (0.3, 0.5), (0.9, 4), (0.2, 1)]:
        add("riskFromOddsRatio", [r0, o], risk_from_odds_ratio(r0, o))
    for r0, r1 in [(0.1, 0.2), (0.05, 0.059), (0.2, 0.1), (0.5, 0.75)]:
        a, b = fr(r0), fr(r1)
        add("compareRisks", [r0, r1], {"times": b / a, "relative": b / a - 1, "difference": b - a, "numberFor1": 1 / abs(b - a),
                                        "oddsRatio": (b / (1 - b)) / (a / (1 - a))})

    # odds
    for p in [0.5, 0.2, 0.75, 0.01, 0.999, 1 / 3]:
        pf = F(1, 3) if p == 1 / 3 else fr(p)
        add("convertChance", [p], {"percent": pf * 100, "oneIn": 1 / pf, "oddsFor": pf / (1 - pf), "oddsAgainst": (1 - pf) / pf,
                                   "decimal": 1 / pf, "fractional": (1 - pf) / pf,
                                   "moneyline": (-100 * pf / (1 - pf)) if pf > F(1, 2) else (100 * (1 - pf) / pf)},
            note="moneyline at exactly 0.5 is +100")


build()
json.dump({"_comment": "Written by pipeline/reference.py (exact fractions and 60-digit decimals). Do not edit by hand.",
           "vectors": V}, sys.stdout, indent=0)
