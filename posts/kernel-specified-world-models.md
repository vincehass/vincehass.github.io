---
title: "Kernel-Specified World Models for Structure-Based Molecule Generation"
date: "2026-11-24"
tags: ["Research", "Under review"]
summary: "A design loop has a generator, a slow accurate oracle, and a learned representation between them. We stop letting a self-supervised objective decide that representation and specify it with a teacher kernel — which then also bounds the sampler, calibrates its pessimism, and governs the loop's stability."
---

# Kernel-Specified World Models for Structure-Based Molecule Generation

> **Status: under double-blind review.** This post is a readable walk through the paper's argument; it reports no numbers, because the benchmarks were pre-registered and the acceptance thresholds fixed before any run.
>
> **Update, 10 December 2026 — the synthetic gate has been run.** The representational claims below hold; the spectral rate law in §1 is refuted on the only design that can identify it. Results and the full accounting are in [SpecWM-GFN at the Synthetic Gate](post.html?post=specwm-synthetic-gate). Read §1 as the argument I made, not as the argument the data support.

A structure-based design loop has three parts: a generator that proposes molecules, a slow accurate oracle that scores them, and a learned representation sitting between the two. The first two get all the attention. This work is about the third, and about a single observation: **the representation is usually whatever a self-supervised objective happens to produce, and it does not have to be.**

## Two failure modes in a design loop

Co-folding models changed what an evaluator can be. BOLTZ-2 returns a full-atom complex, an interface confidence (ipTM) and a predicted affinity — a far better signal than a docking score, and far too slow for a generative loop. One complex costs tens of seconds, while a GFlowNet trained to sample proportionally to reward consumes $10^5$–$10^7$ reward evaluations. That forces a two-timescale architecture: a fast learned surrogate inside the loop, the oracle outside it, periodic active-learning refreshes.

Two failure modes compound inside that architecture.

**The surrogate's representation is undetermined.** A joint-embedding predictive architecture predicts in latent space rather than reconstructing inputs, which is the right instinct for molecules — but what it *retains* is decided implicitly by the self-prediction objective. Feed an encoder fast ETKDGv3 conformers, which differ from the oracle's induced-fit poses by coordinate noise that is large in RMSD and irrelevant to binding, and it happily reports two affinities for two conformers of the same ligand.

**The optimiser exploits the surrogate.** A GFlowNet sampling $P(x) \propto R(x)$ with $R$ learned samples proportionally to $R$'s *errors* wherever they are positive and large — which is exactly the out-of-distribution region a diverse sampler is rewarded for reaching. Diversity makes this worse, not better.

Both failures are statements about the geometry of one latent space. So we specify that geometry instead of inheriting it.

## One kernel, six roles

A **teacher kernel** states which partially built molecules should be close. It is built from four channels: oracle affinity paired with protein–ligand interaction fingerprints, a label-Gram channel, ensemble-averaged pharmacophore geometry, and assembly order. We double-centre it, temper its leading $m$ eigenvalues by $\alpha \in [0,1]$, and regress the encoder's Gram matrix onto the result:

$$
K_{ij} = e^{-d(x_i,x_j)/\sigma}, \qquad \widetilde{K} = CKC = U\Lambda U^\top, \qquad K^\alpha = n\,\frac{U\Lambda^\alpha U^\top}{\operatorname{tr}\Lambda^\alpha}.
$$

A GFlowNet then assembles fragments on the resulting manifold. The claim of the paper is that in a *closed* loop these are not separate concerns but one object seen from several sides.

![The two-timescale SpecWM-GFN loop](assets/img/posts/specwm-loop.svg)
*Figure 1. The fast timescale updates the policy over a frozen latent manifold; the slow timescale labels candidates, rebuilds the kernel and re-aligns the encoder. The kernel (green) is the single object that specifies the geometry, bounds the sampler, calibrates pessimism and whose drift must be controlled.*

The same kernel does four further jobs inside the loop, and we prove the four corresponding results.

### 1. Conformer invariance

Write the input as $(s, \nu)$: content and nuisance. We want the encoder to ignore $\nu$ — the particular cheap conformer drawn for a state. The useful quantity is the response to a nuisance swap, and an exact identity reduces it to a *nuisance variance* at each frame, which in turn reduces to bounding one trace.

Here the spectrum does the work. Testing that residual against the identity gives the obvious trace bound. Testing it instead against the rank-$n_0$ projector onto the directions the centred target leaves unconstrained gives something much sharper, where

$$
n_0 = n - 1 - m
$$

is what we call the **spectral slack**.

![Tempered spectrum, retained rank and spectral slack](assets/img/posts/spectral-slack.svg)
*Figure 2. Left: tempering flattens the retained spectrum; truncation at rank $m$ leaves $n_0 = n-1-m$ unconstrained directions. Right: at our settings the two bounds differ by a factor of 180. At $\varepsilon = 10^{-4}$ the trace bound certifies the nuisance response only to within 80% of the latent norm, against a trivial bound of 200%; the slack bound certifies 6.0%.*

A matching construction shows the resulting $\varepsilon^{1/4}$ rate cannot be improved without a hypothesis the alignment loss does not supply. The certificate also improves as $m$ decreases — at a cost in expressivity, which is why $m$ is swept rather than fixed from theory.

> **Refuted (December 2026).** This is the rate law the synthetic gate was built to test, and it does not survive. On the identified three-predictor design the $n_0$ exponent comes out at $+0.2227$ against a registered $-0.25$, and on the pinned one-dimensional sweep the $\varepsilon$ exponent comes out at $-0.164$ against a registered $+0.25$. The nuisance response the certificate is about *does* fall, by $5.2\times$, and reproduces on two oracles; the spectral account of why is wrong. See [the results post](post.html?post=specwm-synthetic-gate).

One honest caveat, stated in the paper and worth repeating: this certificate is about the *conformer cache*. What decides transfer to physics is the Wasserstein distance from that cache to the bioactive ensemble, which no amount of training reduces. So we measure it rather than infer invariance from the loop.

### 2. The sampler’s total-variation floor

The policy acts on the frozen manifold through a random-feature lift, and the trajectory-balance residual $u_\theta$ decomposes by the law of total variance into a representation term and an optimisation term:

$$
\operatorname{Var}(u_\theta) = \underbrace{\mathbb{E}_\tau \operatorname{Var}_\nu(u_\theta \mid \tau)}_{\text{representation noise}} + \underbrace{\operatorname{Var}_\tau \mathbb{E}_\nu[u_\theta \mid \tau]}_{\text{optimisation error}} .
$$

The first term does not go away with better optimisation. It leaves a **floor** on the total-variation distance to the reward-proportional target, controlled by the tempered spread $\kappa_\alpha$ — and since $\alpha \mapsto \kappa_\alpha$ is strictly increasing, tempering *lowers* that floor.

This is the strongest form of the thesis: a GFlowNet trained to perfect optimisation error on a noisy representation still misses reward-proportionality by the floor term. **Representation quality is a hard bound on what the sampler can be.**

### 3. Calibrated pessimism

The fast-timescale reward uses a kernel-ridge head in the latent RKHS, whose predictive variance $u(x)$ is a function of the same Gram matrix the alignment loss regresses — a pure novelty measure, large exactly on the out-of-distribution scaffolds a diverse sampler proposes. The reward subtracts $\beta_{\mathrm{eff}} u(x)$, and the construction is in that coefficient:

$$
\beta_{\mathrm{eff}} = \beta_0 + C_\beta \,\|\widetilde{S} - K^\alpha\|_F .
$$

The kernel-ridge width is valid only to the extent that the student Gram matrix equals the target, so **the measured alignment error is the calibration constant of the pessimism term**, not a side metric — and it is already computed every step. The loop is pessimistic for sampling and optimistic for acquisition, which is coherent only because both are computed in the same aligned geometry.

### 4. Closed-loop stability

Each round of labels can move the kernel, and a moving teacher invalidates the manifold the policy was trained on. Tempering gives a computable step size via the truncation gap $g_\alpha$, and the policy and random-feature frequencies are transported by a Procrustes factor at every re-alignment — because a small subspace rotation does *not* bound the change of coordinates inside it, and the frozen policy consumes coordinates.

The stability result is the one I find most useful in practice. Writing $a_t$ for the teacher increment, the loop obeys

$$
a_t \le \big(1 - \rho(1 - L_K L_P)\big)\,a_{t-1} + \rho L_K c ,
$$

so **it contracts if and only if the loop gain $L_K L_P < 1$, for every trust-region size $\rho$**. The steady state is independent of $\rho$; $\rho$ sets only the rate. A trust region cannot create stability, only slow convergence. The instruction that follows is to *measure* the loop gain — a regression of $a_t$ on $a_{t-1}$ gives it — rather than to tune $\rho$ against instability.

## Pair sampling and the trajectory channel

One result surprised us enough to change a line of the data pipeline. The trajectory channel of the kernel is supposed to relate latent similarity to flow. Under **within-episode** pair sampling it does not: a fragment-assembly DAG is *graded* — every state is occupied at exactly one depth — so the joint occupation probability cancels and the target reduces to a function of the depth gap alone, with no flow dependence at all.

Under **replay-stream** sampling, with windows that may cross episode boundaries, the correspondence holds: latent cosine similarity becomes an admissible potential for subtrajectory credit, weighted by $1/F(s')$ so the geometry favours continuations that are reachable but low-flow rather than high-traffic ones. The implementation consequence is one line; the difference in what the channel means is total.

## Benchmarks and current status

No experimental result is reported in *this version* of the paper, which is explicit that Sections 5 and 6 are protocols rather than summaries. What it stages:

- **SynthFrag**, a CPU benchmark whose reward-proportional target is computable in closed form by dynamic programming, so the sampler's error is *measured* rather than estimated.
- **ChemFrag**, 2600 real fragment-assembled molecules with conformer ensembles as the nuisance variable and a documented surrogate oracle — explicitly *not* a learned affinity model, so no number it produces transfers to measured affinity.
- Both **pre-registered**: arms, metrics and acceptance thresholds fixed before any run, including the readouts we expect to come out flat, with the thresholds shipped as executable assertions so a run that misses one fails loudly.

Behind that gate sits the biological programme: a benchmark on **three kinases and three class A GPCRs** with BOLTZ-2 as a frozen oracle, each experiment stated with its goal, the difficulty it is designed around, and a falsification condition — sized to a single 16–24 GB GPU.

Both synthetic benchmarks have since been run, and the ordering rule is doing its job: the gate is **shut**, so no oracle budget has been spent. The short version is that kernel alignment reduces total variation to the reward-proportional law by 44% on SynthFrag and 40% on ChemFrag against a self-predictive JEPA latent, with the conformer-swap response cut $5.2\times$ and the linear probe *rising* rather than collapsing — and that the spectral rate law offered to explain all of it is not supported by the data. The full accounting, including the two negative ablations and the arm whose trajectory-balance loss is lowest while its sampling accuracy is worst, is in [SpecWM-GFN at the Synthetic Gate](post.html?post=specwm-synthetic-gate).

## Open assumptions

Two appendices pair every assumption we could not discharge with a measurement or a replacement: the RKHS ball behind the confidence width is replaced by a weighted split-conformal quantile costing 15.6% of the oracle budget; the two-timescale convergence claim is replaced by input-to-state stability; the completion-based identifiability route is simply unavailable at our block size, and we say so rather than implying the stronger guarantee.

That last one is a useful negative result. It tells us which of two plausible justifications for a practical rule — forcing at least 25% labelled molecules per clip — is actually load-bearing. It is not identifiability. It is the absence of a gauge orbit on which the oracle channel constrains the representation of unlabelled chemistry not at all, while the loss curve looks healthy throughout.

*Comments and criticism welcome by [email](mailto:nadhir.hassen@adelaide.edu.au).*
