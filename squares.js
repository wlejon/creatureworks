// Least squares over what is pushed and what comes of it: a push that is over leaves what it moved going evenly on, so a shape of one, gone over twice, is a line in time from there. What two such
// shapes have in common is summed only while either is still being pushed; the rest is known from the sums of 1, t and t2 (a minute's act has thousands of moments, a footfall some twenty).

// (Small, and called often: a long loop in one call is slow in our compiler.)
export function dots(A, p, q, n) { let s = 0; for (let k = 0; k < n; k++) s += A[p + k] * A[q + k]; return s; }
export function dotOf(A, p, x, n) { let s = 0; for (let k = 0; k < n; k++) s += A[p + k] * x[k]; return s; }
export function takes(x, A, p, v, n) { for (let k = 0; k < n; k++) x[k] -= A[p + k] * v; }
/** x[s - o] += v y[s], from a to before b. */
export function gives(x, o, y, v, a, b) { for (let s = a; s < b; s++) x[s - o] += y[s] * v; }
export function along(y, r, o, a, b) { let v = 0; for (let s = a; s < b; s++) v += y[s] * r[s - o]; return v; }
/** Evenly on from v, by d a step. */
export function runs(y, a, b, v, d) { for (let s = a; s < b; s++) y[s] = v + d * (s - a); }
function both(U, V, a, b) { let v = 0; for (let m = a; m < b; m++) v += U[m] * V[m]; return v; }
function picked(y, at) { const V = new Float64Array(at.length); for (let m = 0; m < V.length; m++) V[m] = y[at[m]]; return V; }
function times(V, w) { const U = new Float64Array(V.length); for (let m = 0; m < V.length; m++) U[m] = V[m] * w[m]; return U; }

/** The moments looked at: at (which steps), T (when each is). */
export class Moments {
    constructor(at, T) { this.at = Int32Array.from(at); this.T = Float64Array.from(T); this.M = at.length; }
    /** The first of them after step s. */
    after(s) { let a = 0, b = this.M; while (a < b) { const m = (a + b) >> 1; if (this.at[m] > s) b = m; else a = m + 1; } return a; }
    /** A shape y (by steps): nothing up to step `first`, a line from step `over` on. */
    shape(y, first, over) {
        const { T, M } = this, V = picked(y, this.at), from = Math.min(M, this.after(first)); let till = Math.min(M, this.after(over)), a = 0, b = 0;
        if (till < M - 1) { b = (V[M - 1] - V[till]) / (T[M - 1] - T[till]); a = V[till] - b * T[till]; } else till = M;
        return { V, from, till, a, b };
    }
    /** 1, and t. */
    line() { return [{ V: new Float64Array(this.M).fill(1), from: 0, till: 0, a: 1, b: 0 }, { V: this.T, from: 0, till: 0, a: 0, b: 1 }]; }
    /** What every two of `shapes` have in common, each moment weighed by w: out[n i + j], j <= i. */
    common(shapes, w) {
        const { T, M } = this, n = shapes.length, out = new Float64Array(n * n), one = new Float64Array(M + 1), t1 = new Float64Array(M + 1), t2 = new Float64Array(M + 1);
        for (let m = M - 1; m >= 0; m--) { one[m] = one[m + 1] + w[m]; t1[m] = t1[m + 1] + w[m] * T[m]; t2[m] = t2[m + 1] + w[m] * T[m] * T[m]; }
        for (let i = 0; i < n; i++) {
            const p = shapes[i], U = times(p.V, w);
            for (let j = 0; j <= i; j++) { const q = shapes[j], a = Math.max(p.from, q.from), e = Math.max(a, p.till, q.till); out[n * i + j] = both(U, q.V, a, e) + p.a * q.a * one[e] + (p.a * q.b + q.a * p.b) * t1[e] + p.b * q.b * t2[e]; }
        }
        return out;
    }
    /** Each shape against what is wanted (by moments), weighed. */
    against(shapes, w, to) { const U = times(to, w); return shapes.map((p) => both(U, p.V, p.from, this.M)); }
}
function factorRow(A, n, i) { for (let j = 0; j <= i; j++) { const s = A[n * i + j] - dots(A, n * i, n * j, j); A[n * i + j] = i === j ? Math.sqrt(Math.max(s, 1e-12)) : s / A[n * j + j]; } }
/** Normal equations, solved by Cholesky. */
export class Squares {
    constructor(n) { this.n = n; this.A = new Float64Array(n * n); this.b = new Float64Array(n); }
    /** What Moments.common and .against gave, for the unknowns `ix` (going up). */
    add(ix, C, B) { const { n, A, b } = this, m = ix.length; for (let i = 0; i < m; i++) { const o = n * ix[i]; for (let j = 0; j <= i; j++) A[o + ix[j]] += C[m * i + j]; b[ix[i]] += B[i]; } }
    /** w x[i]^2 */
    small(i, w) { this.A[this.n * i + i] += w; }
    /** Once, after all of it is in; then `solve` for any right side. */
    factor() { const { n, A } = this; for (let i = 0; i < n; i++) factorRow(A, n, i); return this; }
    solve(b = this.b) {
        const { n, A } = this, x = Float64Array.from(b);
        for (let i = 0; i < n; i++) x[i] = (x[i] - dotOf(A, n * i, x, i)) / A[n * i + i];
        for (let i = n - 1; i >= 0; i--) { x[i] /= A[n * i + i]; takes(x, A, n * i, x[i], i); }
        return x;
    }
}
