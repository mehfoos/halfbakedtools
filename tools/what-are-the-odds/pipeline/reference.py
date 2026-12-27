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


# ====================================================================================================
# Round 2 (Dec 2026): "between", working backwards, a starting view of one's own, two counts over time,
# dice totals, collecting a full set, how unusual a measurement is, overlapping events.
# Written from the definitions, before and separately from the code in web/calc.ts.
# ====================================================================================================
def with_prec(prec, fn, *args):
    """Runs fn with more decimal digits, for the few cases where 60 are not enough."""
    old = getcontext().prec
    getcontext().prec = prec
    try:
        return +fn(*args)
    finally:
        getcontext().prec = old


def root(x, k):
    """The k-th root of a positive fraction."""
    return (dec(x).ln() / k).exp()


# ---------- Between a and b ----------
def binom_between(a, b, n, p):
    return sum((binom_pmf(i, n, p) for i in range(max(a, 0), min(b, n) + 1)), F(0))


def binom_between_peak(a, b, n):
    """The chance p at which "between a and b of n" is likeliest: where the slope
    n [C(n-1, a-1) p^(a-1) q^(n-a) - C(n-1, b) p^b q^(n-b-1)] is zero."""
    if a <= 0 and b >= n:
        return None
    if a <= 0:
        return 0
    if b >= n:
        return 1
    return 1 / (1 + root(F(C(n - 1, b), C(n - 1, a - 1)), b - a + 1))


def pois_between(a, b, mu):
    return sum((pois_pmf(i, mu) for i in range(max(a, 0), b + 1)), D(0))


def pois_between_peak(a, b):
    """The average at which "between a and b events" is likeliest: where mu^(a-1)/(a-1)! = mu^b/b!."""
    if a <= 0:
        return 0
    return root(F(math.factorial(b), math.factorial(a - 1)), b - a + 1)


def hyper_between(a, b, N, K, n):
    return sum((hyper_pmf(i, N, K, n) for i in range(max(a, 0), min(b, n, K) + 1)), F(0))


# ---------- Working backwards ----------
def chance_for_at_least(k, n, target):
    """The chance each time at which "at least k in n tries" has exactly the target chance."""
    target = dec(target)

    def tail(p):
        return sum(D(C(n, i)) * p ** i * (1 - p) ** (n - i) for i in range(k, n + 1))
    lo, hi = D(0), D(1)
    for _ in range(190):
        m = (lo + hi) / 2
        if tail(m) < target:
            lo = m
        else:
            hi = m
    return (lo + hi) / 2


def binom_allow(target, n, p):
    """Smallest k with P(X <= k) >= target."""
    acc = F(0)
    for k in range(n + 1):
        acc += binom_pmf(k, n, p)
        if acc >= fr(target):
            return k
    return n


def pois_allow(target, mu):
    acc, k = D(0), 0
    while True:
        acc += pois_pmf(k, mu)
        if acc >= dec(target):
            return k
        k += 1


def mean_for_at_least(k, target):
    """The average number at which "at least k events" has exactly the target chance."""
    return gamma_inv(dec(target), k, 1)


def draws_for_at_least(k, target, N, K):
    """Fewest items to draw for the chance of at least k marked to reach the target (None if K < k)."""
    if K < k:
        return None
    for n in range(max(k, 1), N + 1):
        if hyper_at_least(k, N, K, n) >= fr(target):
            return n
    return N


def tries_for_streak(target, r, p, kind):
    n = r
    while streak(n, r, p, kind) < fr(target):
        n += 1
    return n


def binom_rare_high(n, p, level):
    """Smallest count k whose "k or more" chance is at most `level` (n + 1 when even "all n" is likelier than that)."""
    for k in range(n + 1):
        if binom_at_least(k, n, p) <= fr(level):
            return k
    return n + 1


def binom_rare_low(n, p, level):
    """Largest count k whose "k or fewer" chance is at most `level` (-1 when even "none" is likelier than that)."""
    for k in range(n, -1, -1):
        if binom_at_most(k, n, p) <= fr(level):
            return k
    return -1


# ---------- Gamma and beta functions for parameters that are not whole numbers ----------
def bernoulli(m):
    """Bernoulli numbers B_0 .. B_m as exact fractions."""
    B = [F(0)] * (m + 1)
    B[0] = F(1)
    for n in range(1, m + 1):
        B[n] = -sum(C(n + 1, j) * B[j] for j in range(n)) / (n + 1)
    return B


BERN = bernoulli(60)


def lgamma_dec(x):
    """ln Gamma(x) for a positive fraction x: shift x up past 90, then Stirling's series with 30 terms."""
    x = fr(x)
    shift = D(1)
    while x < 90:
        shift *= dec(x)
        x += 1
    y = dec(x)
    s = (y - D("0.5")) * y.ln() - y + (2 * PI).ln() / 2
    for k in range(1, 31):
        s += dec(BERN[2 * k]) / (2 * k * (2 * k - 1) * y ** (2 * k - 1))
    return s - shift.ln()


def pi_dec():
    """pi by Machin's formula, to the working precision."""
    def atan_inv(n):
        total, term, k, n2 = D(0), D(1) / n, 0, n * n
        while abs(term) > D(10) ** -(getcontext().prec + 5):
            total += term / (2 * k + 1) * (1 if k % 2 == 0 else -1)
            term /= n2
            k += 1
        return total
    return 4 * (4 * atan_inv(5) - atan_inv(239))


PI = with_prec(450, pi_dec)


def beta_cdf2(x, a, b):
    """P(Beta(a, b) <= x) for any positive fractions a, b:
    x^a (1-x)^b / (a B(a, b)) * sum over n >= 0 of [(a+b)(a+b+1)...(a+b+n-1) / ((a+1)...(a+n))] x^n,
    summed on whichever side of the average converges faster."""
    x, a, b = dec(x), fr(a), fr(b)
    if x <= 0:
        return D(0)
    if x >= 1:
        return D(1)
    if x > dec(a / (a + b)):
        return 1 - beta_cdf2(1 - x, b, a)
    da, db = dec(a), dec(b)
    log_front = da * x.ln() + db * (1 - x).ln() - da.ln() - (lgamma_dec(a) + lgamma_dec(b) - lgamma_dec(a + b))
    total, term, n = D(0), D(1), 0
    tiny = D(10) ** -(getcontext().prec + 5)
    while True:
        total += term
        term *= (da + db + n) / (da + 1 + n) * x
        n += 1
        if term < tiny * total:
            break
    return log_front.exp() * total


def beta_inv2(p, a, b):
    # 400 halvings: an answer as small as 1e-46 (the 0.5% point of Beta(0.05, 0.95)) still gets all its figures.
    lo, hi = D(0), D(1)
    for _ in range(400):
        m = (lo + hi) / 2
        if beta_cdf2(m, a, b) < dec(p):
            lo = m
        else:
            hi = m
    return (lo + hi) / 2


def gamma_cdf2(x, shape, rate):
    """P(Gamma(shape, rate) <= x) for any positive fraction shape: z^s e^-z / Gamma(s + 1) * sum of z^n / ((s+1)...(s+n))."""
    z, s = dec(rate) * dec(x), fr(shape)
    if z <= 0:
        return D(0)
    ds = dec(s)
    log_front = ds * z.ln() - z - lgamma_dec(s + 1)
    total, term, n = D(0), D(1), 0
    tiny = D(10) ** -(getcontext().prec + 5)
    while True:
        total += term
        n += 1
        term *= z / (ds + n)
        if term < tiny * total:
            break
    return log_front.exp() * total


def gamma_inv2(p, shape, rate):
    lo, hi = D(0), D(1)
    while gamma_cdf2(hi, shape, rate) < dec(p):
        hi *= 2
    for _ in range(400):
        m = (lo + hi) / 2
        if gamma_cdf2(m, shape, rate) < dec(p):
            lo = m
        else:
            hi = m
    return (lo + hi) / 2


def rising(x, n):
    """x (x + 1) ... (x + n - 1), exact."""
    out = F(1)
    for i in range(n):
        out *= fr(x) + i
    return out


# ---------- A rate from a count, from any beta starting view ----------
def beta_range(a, b, level, ends=None):
    """The `level`% range of Beta(a, b). Where the curve is highest at an end (a <= 1, or b <= 1) the range starts at
    that end and the whole leftover chance is cut from the other side. `ends` asks for that whatever the curve:
    "below" starts at 0 (none were seen), "above" ends at 1 (every one was)."""
    L = D(level) / 100
    if ends == "below" or (ends is None and fr(a) <= 1 and fr(b) > 1):
        return {"lo": D(0), "hi": beta_inv2(L, a, b)}
    if ends == "above" or (ends is None and fr(b) <= 1 and fr(a) > 1):
        return {"lo": beta_inv2(1 - L, a, b), "hi": D(1)}
    t = (1 - L) / 2
    return {"lo": beta_inv2(t, a, b), "hi": beta_inv2(1 - t, a, b)}


def beta_binom_pmf2(j, m, a, b):
    """Chance of j in the next m tries when the rate is Beta(a, b), a and b any positive fractions."""
    if j < 0 or j > m:
        return F(0)
    return C(m, j) * rising(a, j) * rising(b, m - j) / rising(fr(a) + fr(b), m)


def beta_binom_at_least2(j, m, a, b):
    return sum((beta_binom_pmf2(i, m, a, b) for i in range(max(j, 0), m + 1)), F(0))


def likeliest(pmf, top):
    """Every count from 0 to top whose chance equals the largest."""
    values = [pmf(j) for j in range(top + 1)]
    best = max(values)
    return [j for j, v in enumerate(values) if v == best]


def checks_needed(limit, c, level, a0, b0):
    """Fewest tries n (at least 1, at least c) such that, after c in n, the rate is `level`% likely to be at or
    below `limit`, starting from Beta(a0, b0)."""
    n = max(c, 1)
    while beta_cdf2(limit, fr(a0) + c, fr(b0) + n - c) < D(level) / 100:
        n += 1
    return n


def checks_needed_classical(limit, c, level):
    """Fewest tries n such that, if the rate were `limit`, c or fewer in n would have a chance of at most 1 - level."""
    n = max(c, 1)
    while binom_at_most(c, n, limit) > 1 - F(level, 100):
        n += 1
    return n


# ---------- A count over time, from any gamma starting view ----------
def gamma_range(shape, rate, level, ends=None):
    """`ends` "below": from 0 whatever the shape (none were seen)."""
    L = D(level) / 100
    if ends == "below" or fr(shape) <= 1:
        return {"lo": D(0), "hi": gamma_inv2(L, shape, rate)}
    t = (1 - L) / 2
    return {"lo": gamma_inv2(t, shape, rate), "hi": gamma_inv2(1 - t, shape, rate)}


def gamma_pois_pmf(j, shape, rate, t):
    """Chance of j events in a coming stretch t when the rate is Gamma(shape, rate): negative binomial."""
    if j < 0:
        return D(0)
    s, R, t = fr(shape), fr(rate), fr(t)
    return dec(rising(s, j) / math.factorial(j) * (t / (R + t)) ** j) * (dec(s) * dec(R / (R + t)).ln()).exp()


def gamma_pois_at_least(j, shape, rate, t):
    return 1 - sum((gamma_pois_pmf(i, shape, rate, t) for i in range(0, j)), D(0))


def gamma_pois_range(shape, rate, t, level):
    tail = (1 - D(level) / 100) / 2
    j, acc, lo = 0, D(0), None
    while True:
        acc += gamma_pois_pmf(j, shape, rate, t)
        if lo is None and acc >= tail:
            lo = j
        if acc >= 1 - tail:
            return [lo, j]
        j += 1


def watch_needed(limit, c, level, shape0, rate0):
    """How long to watch so that, with c events in that time, the rate is `level`% likely to be at or below
    `limit`, starting from Gamma(shape0, rate0) (the flat start is shape 1, rate 0). Never below 0."""
    return max(D(0), gamma_inv2(D(level) / 100, fr(shape0) + c, 1) / dec(limit) - dec(rate0))


# ---------- Two counts over time ----------
def rate_higher(kA, TA, kB, TB, start=1):
    """Chance that A's rate is above B's, each from a flat start: with X ~ Gamma(kA + 1) and Y ~ Gamma(kB + 1),
    X / TA > Y / TB exactly when X / (X + Y) > TA / (TA + TB), and X / (X + Y) is Beta(kA + 1, kB + 1).
    `start` is what the start adds to each count: 1 for the flat start, 0 for the second opinion, which adds nothing.
    With nothing added, a side that saw none has a rate of zero, so it is the higher one with a chance of 0 (and the
    other with a chance of 1); with none on both sides there is no answer."""
    x = dec(fr(TA) / (fr(TA) + fr(TB)))
    if fr(start) == 1:
        return 1 - beta_cdf(x, kA + 1, kB + 1)
    if fr(start) == 0:
        if kA == 0 and kB == 0:
            raise ValueError("no answer with none on both sides and nothing added")
        return dec(0) if kA == 0 else dec(1) if kB == 0 else 1 - beta_cdf(x, kA, kB)
    return 1 - beta_cdf2(x, kA + fr(start), kB + fr(start))


def rate_ratio(kA, TA, kB, TB, level):
    """The `level`% range of (A's rate) / (B's rate). One-sided from 0 when A saw none, unbounded above when B saw none."""
    L = D(level) / 100
    scale = dec(fr(TB) / fr(TA))

    def at(q):
        v = beta_inv(q, kA + 1, kB + 1)
        return scale * v / (1 - v)
    if kA == 0 and kB == 0:
        return {"lo": D(0), "hi": None}
    if kA == 0:
        return {"lo": D(0), "hi": at(L)}
    if kB == 0:
        return {"lo": at(1 - L), "hi": None}
    t = (1 - L) / 2
    return {"lo": at(t), "hi": at(1 - t)}


# ---------- Dice ----------
def dice_dist(groups):
    """Chance of each total of several dice. groups is a list of [how many, sides]. Returns the smallest total and
    the chances of that total, the next, and so on."""
    dist = [F(1)]
    low = 0
    for count, sides in groups:
        for _ in range(count):
            new = [F(0)] * (len(dist) + sides - 1)
            for i, v in enumerate(dist):
                for face in range(sides):
                    new[i + face] += v / sides
            dist = new
            low += 1
    return {"min": low, "dist": dist}


def dice_high_dist(groups):
    """Chance that the highest single roll is 1, 2, ...: P(highest <= x) is the product of (min(x, sides) / sides)."""
    top = max(s for _, s in groups)

    def at_most(x):
        out = F(1)
        for count, sides in groups:
            out *= F(min(x, sides), sides) ** count
        return out
    return {"min": 1, "dist": [at_most(x) - at_most(x - 1) for x in range(1, top + 1)]}


def dice_low_dist(groups):
    """Chance that the lowest single roll is 1, 2, ...: P(lowest >= x) is the product of ((sides - x + 1) / sides)."""
    top = min(s for _, s in groups)

    def at_least(x):
        out = F(1)
        for count, sides in groups:
            out *= F(max(0, sides - x + 1), sides) ** count
        return out
    return {"min": 1, "dist": [at_least(x) - at_least(x + 1) for x in range(1, top + 1)]}


def dice_mean(groups):
    return sum(F(count * (sides + 1), 2) for count, sides in groups)


def dice_sd(groups):
    return dec(sum(F(count * (sides * sides - 1), 12) for count, sides in groups)).sqrt()


# ---------- Collecting a full set ----------
def distinct_dist(n, m):
    """Chance of having 0, 1, ..., m different kinds after n picks, each pick equally likely to be any of m kinds."""
    dist = [F(1)] + [F(0)] * m
    for _ in range(n):
        new = [F(0)] * (m + 1)
        for j, v in enumerate(dist):
            if v:
                new[j] += v * F(j, m)
                if j < m:
                    new[j + 1] += v * F(m - j, m)
        dist = new
    return dist


def set_chance(n, m, k):
    """Chance of at least k different kinds out of m after n picks."""
    return sum(distinct_dist(n, m)[k:], F(0))


def set_picks_for(target, m, k):
    n = k
    while set_chance(n, m, k) < fr(target):
        n += 1
    return n


def set_mean(m, k):
    return sum(F(m, m - i + 1) for i in range(1, k + 1))


def set_sd(m, k):
    return dec(sum(F((i - 1) * m, (m - i + 1) ** 2) for i in range(1, k + 1))).sqrt()


def rare_chances(m1, m2, ratio):
    """Chance per pick of one particular common kind and of one particular rare kind, when a rare kind turns up
    `ratio` times as often as a common one."""
    p1 = 1 / (m1 + m2 * fr(ratio))
    return p1, fr(ratio) * p1


def set_chance_rare(n, m1, m2, ratio):
    """Chance of the whole set (m1 common kinds, m2 rare) after n picks, by counting out the ways kinds can be
    missing (inclusion and exclusion), in exact fractions."""
    p1, p2 = rare_chances(m1, m2, ratio)
    return sum((-1) ** (i + j) * C(m1, i) * C(m2, j) * (1 - i * p1 - j * p2) ** n
               for i in range(m1 + 1) for j in range(m2 + 1))


def set_mean_rare(m1, m2, ratio):
    """Average number of picks for the whole set: from each state (i common, j rare in hand), one pick plus the
    average from wherever it leads."""
    p1, p2 = rare_chances(m1, m2, ratio)
    E = {}
    for i in range(m1, -1, -1):
        for j in range(m2, -1, -1):
            if i == m1 and j == m2:
                E[i, j] = F(0)
                continue
            a, b = (m1 - i) * p1, (m2 - j) * p2
            E[i, j] = (1 + (a * E[i + 1, j] if a else 0) + (b * E[i, j + 1] if b else 0)) / (a + b)
    return E[0, 0]


def set_picks_for_rare(target, m1, m2, ratio):
    n = m1 + m2
    while set_chance_rare(n, m1, m2, ratio) < fr(target):
        n += 1
    return n


# ---------- A bell curve ----------
def normal_upper(z):
    """Chance that a standard normal quantity is above z. For z > 0 it is half the upper tail of Gamma(1/2) at
    x = z^2 / 2, and the lower tail is sqrt(x) e^-x / Gamma(3/2) * sum of x^n / ((3/2)(5/2)...(1/2 + n)), with
    Gamma(3/2) = sqrt(pi) / 2. Worked out with 450 digits so that 1 minus it keeps its figures far into the tail."""
    z = dec(z)
    if z < 0:
        return 1 - normal_upper(-z)
    if z == 0:
        return D("0.5")

    def upper():
        x = z * z / 2
        total, term, n = D(0), D(1), 0
        tiny = D(10) ** -(getcontext().prec + 5)
        while True:
            total += term
            n += 1
            term *= x / (D("0.5") + n)
            if term < tiny * total:
                break
        lower = x.sqrt() * (-x).exp() / (PI.sqrt() / 2) * total
        return (1 - lower) / 2
    return with_prec(450, upper)


def normal_inv(p):
    """The z with chance p of a standard normal quantity being at or below it."""
    p = dec(p)
    lo, hi = D(-40), D(40)
    for _ in range(140):
        m = (lo + hi) / 2
        cdf = normal_upper(-m) if m < 0 else 1 - normal_upper(m)
        if cdf < p:
            lo = m
        else:
            hi = m
    return (lo + hi) / 2


# ---------- Two things that overlap ----------
def overlap(pA, pB, pBoth):
    a, b, both = fr(pA), fr(pB), fr(pBoth)
    return {
        "either": a + b - both, "neither": 1 - (a + b - both), "onlyA": a - both, "onlyB": b - both,
        "aGivenB": both / b if b else None, "bGivenA": both / a if a else None,
        "aGivenNotB": (a - both) / (1 - b) if b != 1 else None, "bGivenNotA": (b - both) / (1 - a) if a != 1 else None,
        "ifIndependent": a * b, "lift": both / (a * b) if a * b else None,
    }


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


def build2():
    """Round 2: between, working backwards, other starting views, planning, two counts over time, dice,
    collecting a set, a bell curve, two things that overlap."""
    # between a and b
    for a, b, n, p in [(3, 6, 10, 0.5), (2, 4, 20, 0.1), (0, 3, 12, 0.3), (5, 12, 12, 0.7), (4, 4, 9, 0.25), (45, 55, 100, 0.5),
                       (1, 3, 1000, 0.002), (0, 10, 10, 0.4), (2, 5, 8, 0), (2, 5, 8, 1), (0, 0, 8, 0), (90, 110, 2000, 0.05)]:
        add("binomBetween", [a, b, n, p], binom_between(a, b, n, p), note="chance of from a to b (both included) in n tries")
    for a, b, n in [(3, 6, 10), (2, 4, 20), (1, 1, 5), (7, 9, 30), (1, 19, 20), (0, 4, 10), (5, 10, 10), (45, 55, 100), (1, 3, 1000)]:
        add("binomBetweenPeak", [a, b, n], binom_between_peak(a, b, n), rel=1e-9, abs_=1e-12,
            note="the chance each time at which from a to b of n is likeliest; 0 when a is 0, 1 when b is n")
    add("binomBetweenPeak", [0, 10, 10], None, note="every count is included, so there is no peak: NaN")
    for a, b, mu in [(3, 6, 4.5), (0, 2, 2), (2, 2, 0.5), (10, 20, 12.5), (1, 1000, 3), (5, 5, 0), (0, 0, 0), (95, 105, 100)]:
        add("poisBetween", [a, b, mu], pois_between(a, b, mu), note="chance of from a to b events when the average is mu")
    for a, b in [(3, 6), (1, 1), (2, 10), (5, 5), (0, 4), (95, 105)]:
        add("poisBetweenPeak", [a, b], pois_between_peak(a, b), rel=1e-9, abs_=1e-12, note="the average at which from a to b events is likeliest; 0 when a is 0")
    for a, b, N, K, n in [(1, 2, 52, 4, 5), (2, 4, 200, 10, 20), (0, 1, 50, 5, 10), (3, 9, 30, 12, 9), (2, 2, 10, 2, 5), (1, 5, 1000, 3, 400), (4, 6, 20, 3, 10)]:
        add("hyperBetween", [a, b, N, K, n], hyper_between(a, b, N, K, n), note="chance of from a to b of the kind looked for among n drawn from N holding K")

    # working backwards
    for k, n, target in [(1, 10, 0.5), (3, 20, 0.9), (10, 10, 0.01), (2, 5, 0.95), (20, 20, 0.95), (1, 100, 0.99), (50, 100, 0.5), (1, 1, 0.3), (5, 1000, 0.9)]:
        add("chanceForAtLeast", [k, n, target], chance_for_at_least(k, n, target), rel=1e-9, abs_=1e-13,
            note="the chance each time at which at least k in n tries has the target chance")
    for target, n, p in [(0.95, 200, 0.9), (0.5, 10, 0.5), (0.99, 100, 0.01), (0.9, 30, 0.2), (0.999, 500, 0.03), (0.95, 20, 0), (0.95, 20, 1), (0.8, 1, 0.5)]:
        add("binomAllow", [target, n, p], binom_allow(target, n, p), rel=0, abs_=0, note="smallest count m with a chance of at least target that no more than m happen")
    for target, mu in [(0.95, 2), (0.5, 4.5), (0.99, 0.1), (0.9, 30), (0.999, 100), (0.95, 0)]:
        add("poisAllow", [target, mu], pois_allow(target, mu), rel=0, abs_=0, note="smallest count m with a chance of at least target that no more than m events happen")
    for k, target in [(1, 0.9), (3, 0.5), (5, 0.99), (1, 0.5), (10, 0.95), (2, 0.01)]:
        add("meanForAtLeast", [k, target], mean_for_at_least(k, target), rel=1e-9, abs_=1e-13, note="the average number at which at least k events has the target chance")
    for k, target, N, K in [(1, 0.5, 52, 4), (1, 0.95, 200, 10), (2, 0.9, 200, 10), (3, 0.5, 30, 12), (1, 0.99, 1000, 1), (4, 1, 20, 4), (1, 0.3, 10, 10)]:
        add("drawsForAtLeast", [k, target, N, K], draws_for_at_least(k, target, N, K), rel=0, abs_=0, note="fewest to draw for the chance of at least k of the kind looked for to reach the target")
    add("drawsForAtLeast", [3, 0.5, 20, 2], None, note="the pool holds fewer than k: NaN")
    for target, r, p, kind in [(0.5, 6, 0.5, "success"), (0.95, 6, 0.5, "success"), (0.5, 6, 0.5, "either"), (0.9, 3, 0.2, "success"), (0.5, 10, 0.5, "success"),
                               (0.99, 2, 0.5, "either"), (0.5, 1, 0.1, "success"), (0.75, 4, 0.9, "success")]:
        add("triesForStreak", [target, r, p, kind], tries_for_streak(target, r, p, kind), rel=0, abs_=0, note="fewest tries for the chance of a streak of r to reach the target")
    for n, p, level in [(100, 0.5, 0.025), (10, 0.5, 0.025), (20, 0.1, 0.05), (1000, 0.01, 0.005), (5, 0.5, 0.025), (12, 0.25, 0.025), (50, 0.9, 0.025), (3, 0.5, 0.01)]:
        add("binomRareHigh", [n, p, level], binom_rare_high(n, p, level), rel=0, abs_=0, note="smallest count whose 'this many or more' chance is at most level; n + 1 when there is none")
        add("binomRareLow", [n, p, level], binom_rare_low(n, p, level), rel=0, abs_=0, note="largest count whose 'this many or fewer' chance is at most level; -1 when there is none")

    # a rate from a count, from any starting view: Beta(a, b)
    for a, b in [(1, 1), (4, 38), (1, 21), (41, 1), (0.5, 0.5), (2.5, 47.5), (0.2, 19.8), (13, 149), (3.3, 0.7), (1, 0.5), (0.5, 3), (1.5, 1.5), (501, 501), (0.05, 0.95)]:
        for level in (90, 95, 99):
            add("betaRange", [a, b, level], beta_range(fr(a), fr(b), level), rel=1e-7, abs_=1e-10,
                note="the level% range of Beta(a, b); from 0 when a <= 1 < b, up to 1 when b <= 1 < a, otherwise equal tails")
        for x in (0.05, 0.1, 0.5, 0.9):
            add("betaAbove", [x, a, b], 1 - beta_cdf2(str(x), fr(a), fr(b)), rel=1e-7, abs_=1e-11, note="chance that a Beta(a, b) rate is above x")
    for j, m, a, b in [(1, 10, 4, 38), (2, 10, 0.5, 3.5), (0, 10, 1, 41), (7, 20, 4.2, 9.9), (0, 5, 2.5, 47.5), (3, 3, 0.2, 19.8), (1, 365, 2, 2), (50, 100, 13, 149), (2, 50, 1, 101)]:
        add("betaBinomPmf", [j, m, a, b], beta_binom_pmf2(j, m, fr(a), fr(b)), note="chance of exactly j in the next m tries when the rate is Beta(a, b)")
        add("betaBinomAtLeast", [j, m, a, b], beta_binom_at_least2(j, m, fr(a), fr(b)))
    for m, a, b in [(10, 4, 38), (10, 1, 1), (10, 0.5, 3.5), (20, 4.2, 9.9), (5, 41, 1), (4, 2, 2), (3, 3, 3), (100, 13, 149), (1, 0.5, 0.5), (9, 1, 21)]:
        add("likeliestBetaBinom", [m, a, b], likeliest(lambda j: beta_binom_pmf2(j, m, fr(a), fr(b)), m), rel=0, abs_=0, note="every count that is the likeliest, lowest first")
    for limit, c, level, a0, b0 in [(0.01, 0, 95, 1, 1), (0.01, 0, 90, 1, 1), (0.1, 0, 95, 1, 1), (0.05, 1, 95, 1, 1), (0.05, 2, 90, 1, 1), (0.001, 0, 99, 1, 1), (0.02, 0, 95, 0.4, 19.6),
                                    (0.02, 3, 95, 2, 98), (0.5, 0, 95, 1, 1), (0.1, 0, 95, 5, 5), (0.2, 4, 99, 1, 1)]:
        add("checksNeeded", [limit, c, level, a0, b0], checks_needed(str(limit), c, level, fr(a0), fr(b0)), rel=0, abs_=0,
            note="fewest tries n so that, after c in n, the rate is level% likely to be at or below the limit, starting from Beta(a0, b0)")
    for limit, c, level in [(0.01, 0, 95), (0.01, 0, 90), (0.1, 0, 95), (0.05, 1, 95), (0.05, 2, 90), (0.001, 0, 99), (0.5, 0, 95), (0.2, 4, 99), (0.02, 3, 95)]:
        add("checksNeededClassical", [limit, c, level], checks_needed_classical(fr(limit), c, level), rel=0, abs_=0,
            note="fewest tries n at which c or fewer would have a chance of at most 100% - level if the rate were the limit")

    # a count over time, from any starting view: Gamma(shape, rate)
    for shape, rate in [(1, 2), (8, 1), (0.5, 0.5), (3.5, 12.25), (1, 0.001), (21, 4), (0.3, 7), (150.5, 30)]:
        for level in (90, 95, 99):
            add("gammaRange", [shape, rate, level], gamma_range(fr(shape), fr(rate), level), rel=1e-7, abs_=1e-10,
                note="the level% range of Gamma(shape, rate); from 0 when the shape is 1 or less, otherwise equal tails")
    for j, shape, rate, t in [(0, 8, 1, 1), (12, 8, 1, 1), (3, 1, 2, 0.5), (0, 0.5, 0.5, 3), (5, 3.5, 12.25, 10), (2, 0.3, 7, 30), (40, 150.5, 30, 6), (1, 21, 4, 0.25)]:
        add("gammaPoisPmf", [j, shape, rate, t], gamma_pois_pmf(j, fr(shape), fr(rate), fr(t)), rel=1e-9, abs_=1e-13,
            note="chance of exactly j events in a coming stretch t when the rate is Gamma(shape, rate)")
        add("gammaPoisAtLeast", [j, shape, rate, t], gamma_pois_at_least(j, fr(shape), fr(rate), fr(t)), rel=1e-9, abs_=1e-12)
    for shape, rate, t in [(8, 1, 1), (1, 2, 0.5), (0.5, 0.5, 3), (3.5, 12.25, 10), (150.5, 30, 6), (21, 4, 0.25), (0.3, 7, 30)]:
        for level in (90, 95):
            add("gammaPoisRange", [shape, rate, t, level], gamma_pois_range(fr(shape), fr(rate), fr(t), level), rel=0, abs_=0,
                note="[lo, hi]: the smallest counts at which the running total reaches (100 - level)/2 % and 100% minus that")
        add("likeliestGammaPois", [shape, rate, t], likeliest(lambda j: gamma_pois_pmf(j, fr(shape), fr(rate), fr(t)), 400), rel=0, abs_=0, note="every count that is the likeliest, lowest first")
    add("likeliestGammaPois", [3, 1, 1], likeliest(lambda j: gamma_pois_pmf(j, 3, 1, 1), 50), rel=0, abs_=0, note="a tie: counts with equal chance are all listed")
    for limit, c, level, shape0, rate0 in [(1, 0, 90, 1, 0), (1, 0, 95, 1, 0), (1, 4, 90, 1, 0), (0.002, 0, 95, 1, 0), (0.5, 2, 99, 1, 0), (0.1, 1, 80, 1, 0), (2, 10, 95, 1, 0),
                                           (0.002, 0, 95, 2, 2000), (0.5, 1, 90, 0.5, 4), (1, 0, 50, 3, 10)]:
        add("watchNeeded", [limit, c, level, shape0, rate0], watch_needed(str(limit), c, level, fr(shape0), fr(rate0)), rel=1e-8, abs_=1e-10,
            note="how long to watch so that, with c events, the rate is level% likely to be at or below the limit, starting from Gamma(shape0, rate0); never below 0")

    # two counts over time
    for kA, TA, kB, TB in [(7, 1, 3, 1), (7, 2, 3, 1), (0, 1, 0, 1), (0, 5, 4, 2), (12, 3.5, 12, 3.5), (30, 10, 18, 12), (1, 0.5, 40, 100), (5, 1, 0, 3), (100, 52, 80, 52)]:
        add("rateHigher", [kA, TA, kB, TB], rate_higher(kA, TA, kB, TB), rel=1e-8, abs_=1e-11, note="chance that A's rate is above B's, each from a flat start")
    for kA, TA, kB, TB in [(7, 1, 3, 1), (7, 2, 3, 1), (0, 5, 4, 2), (12, 3.5, 12, 3.5), (30, 10, 18, 12), (1, 0.5, 40, 100), (100, 52, 80, 52)]:
        for level in (90, 95):
            add("rateRatio", [kA, TA, kB, TB, level], rate_ratio(kA, TA, kB, TB, level), rel=1e-7, abs_=1e-10,
                note="the level% range of A's rate divided by B's; lo is 0 when A saw none; hi is Infinity when B saw none (not in this file)")

    # dice
    for groups in [[[2, 6]], [[1, 6]], [[3, 6]], [[1, 20]], [[2, 6], [1, 4]], [[4, 6]], [[1, 4], [1, 6], [1, 8]], [[10, 6]], [[2, 2]], [[1, 100]], [[5, 10], [2, 3]]]:
        add("diceDist", [groups], dice_dist(groups), note="groups are [how many, sides]; min is the smallest total and dist the chance of that total, the next, and so on")
        add("diceHighDist", [groups], dice_high_dist(groups), note="chance that the highest single roll is 1, 2, ... up to the most sides")
        add("diceLowDist", [groups], dice_low_dist(groups), note="chance that the lowest single roll is 1, 2, ... up to the fewest sides")
        add("diceMean", [groups], dice_mean(groups))
        add("diceSd", [groups], dice_sd(groups))

    # collecting a full set
    for n, m in [(0, 3), (1, 6), (6, 6), (10, 6), (13, 6), (20, 10), (15, 10), (5, 1), (50, 40), (100, 30)]:
        add("distinctDist", [n, m], distinct_dist(n, m), note="chance of having 0, 1, ..., m different kinds after n picks")
    for n, m, k in [(10, 6, 6), (9, 6, 6), (15, 10, 10), (30, 10, 10), (6, 6, 6), (5, 6, 6), (20, 10, 8), (200, 50, 50), (300, 50, 50), (40, 365, 40), (100, 50, 45), (1, 1, 1)]:
        add("setChance", [n, m, k], set_chance(n, m, k), note="chance of at least k different kinds out of m after n picks")
    for target, m, k in [(0.5, 6, 6), (0.95, 6, 6), (0.5, 10, 10), (0.9, 10, 10), (0.99, 20, 20), (0.5, 50, 50), (0.95, 50, 45), (0.5, 1, 1), (0.9, 2, 2), (0.5, 100, 50)]:
        add("setPicksFor", [target, m, k], set_picks_for(target, m, k), rel=0, abs_=0, note="fewest picks for the chance of at least k kinds of m to reach the target")
    for m, k in [(6, 6), (10, 10), (365, 40), (50, 50), (50, 45), (1, 1), (2, 2), (100, 1), (1000, 1000), (20, 19)]:
        add("setMean", [m, k], set_mean(m, k), note="average number of picks to hold k different kinds of m")
        add("setSd", [m, k], set_sd(m, k), note="standard deviation of that number")
    for n, m1, m2, ratio in [(20, 5, 1, 0.1), (60, 5, 1, 0.1), (30, 8, 2, 0.5), (100, 8, 2, 0.25), (12, 6, 0, 1), (10, 3, 3, 1), (200, 10, 5, 0.2), (6, 5, 1, 0.1), (5, 5, 1, 0.1), (40, 0, 4, 0.5), (150, 20, 3, 0.05)]:
        add("setChanceRare", [n, m1, m2, ratio], set_chance_rare(n, m1, m2, ratio), rel=1e-9, abs_=1e-13,
            note="chance of the whole set (m1 common kinds, m2 rare) after n picks, when each rare kind turns up `ratio` times as often as each common kind")
    for m1, m2, ratio in [(5, 1, 0.1), (8, 2, 0.5), (8, 2, 0.25), (6, 0, 1), (3, 3, 1), (10, 5, 0.2), (0, 4, 0.5), (20, 3, 0.05), (1, 1, 0.01), (30, 20, 0.1)]:
        add("setMeanRare", [m1, m2, ratio], set_mean_rare(m1, m2, ratio), note="average number of picks for the whole set")
    for target, m1, m2, ratio in [(0.5, 5, 1, 0.1), (0.95, 5, 1, 0.1), (0.5, 8, 2, 0.25), (0.9, 6, 0, 1), (0.5, 3, 3, 1), (0.9, 10, 5, 0.2), (0.5, 1, 1, 0.01)]:
        add("setPicksForRare", [target, m1, m2, ratio], set_picks_for_rare(target, m1, m2, ratio), rel=0, abs_=0, note="fewest picks for the chance of the whole set to reach the target")

    # a bell curve
    for z in ["0", "0.5", "1", "1.5", "1.96", "2", "2.5758", "3", "4", "5", "6", "8", "10", "20", "37", "-0.5", "-1", "-2", "-3", "-6", "0.001", "1.2815515655446004"]:
        up = normal_upper(z)
        add("normalUpper", [float(z)], up, rel=1e-10, abs_=0, note="chance that a standard normal quantity is above z; the relative error matters far into the tail")
        add("normalCdf", [float(z)], normal_upper("-" + z if not z.startswith("-") else z[1:]) if float(z) != 0 else D("0.5"), rel=1e-10, abs_=0,
            note="chance that it is at or below z")
    for p in ["0.5", "0.975", "0.6", "0.9", "0.99", "0.999", "0.001", "0.9999999", "0.025", "0.000001", "0.25", "1e-12", "1e-20"]:
        add("normalInv", [float(p)], normal_inv(p), rel=1e-9, abs_=1e-12, note="the z with chance p of being at or below it")

    # two things that overlap
    for a, b, both in [(0.3, 0.2, 0.1), (0.5, 0.5, 0.25), (0.4, 0.25, 0), (0.6, 0.3, 0.3), (0.9, 0.8, 0.7), (0.01, 0.05, 0.004), (1, 0.4, 0.4), (0.2, 0, 0), (0.35, 0.65, 0), (0.12, 0.5, 0.06)]:
        add("overlap", [a, b, both], overlap(a, b, both),
            note="either, neither, onlyA, onlyB, aGivenB, bGivenA, aGivenNotB, bGivenNotA, ifIndependent (pA x pB) and lift (pBoth / (pA x pB)); NaN where the condition never happens")


def build3():
    """After the independent review of round 2: ranges that keep the one-sided form of the count, and the comparison
    of two counts over time from a second starting point (nothing added to either count)."""
    for a, b, level, ends in [(2, 80, 95, "below"), (1.001, 41.999, 95, "below"), (6, 86, 90, "below"), (1, 41, 95, "below"), (0.5, 9, 99, "below"),
                              (80, 2, 95, "above"), (43, 3.5, 90, "above"), (41, 1, 95, "above"), (3, 3, 95, "below"), (3, 3, 95, "above")]:
        add("betaRange", [a, b, level, ends], beta_range(fr(a), fr(b), level, ends), rel=1e-7, abs_=1e-10,
            note="the range when none were seen (\"below\": from 0) or every one was (\"above\": up to 1), whatever the starting view")
    for shape, rate, level, ends in [(11, 7, 95, "below"), (1.005, 5.001, 95, "below"), (1, 5, 95, "below"), (3.5, 0.25, 90, "below"), (26, 12, 99, "below")]:
        add("gammaRange", [shape, rate, level, ends], gamma_range(fr(shape), fr(rate), level, ends), rel=1e-7, abs_=1e-10,
            note="the range when none were seen (from 0), whatever the starting view")
    for kA, TA, kB, TB in [(7, 1, 3, 1), (0, 1, 3, 10), (1, 100, 0, 1), (2, 1, 20, 12), (12, 3, 5, 6), (5, 1, 0, 1), (100, 52, 80, 52), (0, 0.000114, 3, 1), (1, 1, 7, 31.6), (4, 1, 1, 1)]:
        add("rateHigher", [kA, TA, kB, TB, 0], rate_higher(kA, TA, kB, TB, 0), rel=1e-8, abs_=1e-11,
            note="chance that A's rate is above B's when nothing is added to either count (the second opinion on the flat start)")


build()
build2()
build3()
json.dump({"_comment": "Written by pipeline/reference.py (exact fractions and 60-digit decimals). Do not edit by hand.",
           "vectors": V}, sys.stdout, indent=0)
