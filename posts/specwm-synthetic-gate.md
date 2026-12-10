---
title: "SpecWM-GFN at the Synthetic Gate: A Robust Effect but a Broken Rate Law"
date: "2026-12-10"
tags: ["Research", "Results", "Under review"]
summary: "Two pre-registered synthetic benchmarks gate the biological programme of SpecWM-GFN. Both have now been run. Kernel alignment cuts total variation to the reward-proportional law by 44% and 40%; the spectral rate law I advanced to explain that effect is refuted on the only design that can identify it."
---

# SpecWM-GFN at the Synthetic Gate

> **Interim experimental report, 10 December 2026.** The method is described in a companion post, [Kernel-Specified World Models](post.html?post=kernel-specified-world-models). Results are at seven seeds, with a larger pre-committed replication in progress.

[Kernel-Specified World Models](post.html?post=kernel-specified-world-models) made two kinds of claim. One was *representational*: specifying a latent geometry with a biochemical teacher kernel, instead of letting a self-supervised objective choose it, produces a representation on which an amortised sampler is substantially more accurate. The other was *mechanistic*: a particular spectral rate law explains why, through a quantity called the spectral slack.

Two synthetic benchmarks were pre-registered to gate the expensive biological programme behind both. Both have now been run. **The representational claims hold. The mechanistic one does not.** This post is about why that split is the useful outcome, and why I would not have been able to say it cleanly without having registered the exponents in advance.

## The gate

The project's ordering rule is that no oracle budget is spent until the synthetic benchmarks support the mechanism. The biological programme — six experiments over real pockets with BOLTZ-2 as a frozen oracle — costs about $1.9 \times 10^5$ oracle calls, and remains unauthorised. The gate is currently **shut**, on the two exponent failures below. What follows is therefore the complete experimental record at this date, not a selection from it.

The two benchmarks both run on CPU with no dependency beyond NumPy, PyTorch and RDKit:

- **SynthFrag** — a generated fragment space with a planted affinity function, an explicit activity-cliff subset, and an *exactly enumerable* terminal distribution. Total variation to the reward-proportional law is therefore **computed, not estimated**.
- **ChemFrag** — 2,600 real molecules with counted stereoisomer pairs, scored by an explicit three-dimensional pharmacophore surrogate at 272 oracle calls per arm.

Every comparison below was registered with its acceptance interval before it was measured, and each is reported against that interval. An underpowered row is reported as *uninformative* rather than as a negative result; an unimplemented control is reported as not measured rather than silently omitted.

## Results on SynthFrag and ChemFrag

![Exact total variation to the reward-proportional law, by representation, on SynthFrag and ChemFrag](assets/img/posts/gate-tv.svg)
*Figure 1. Alignment is the only intervention that moves total variation, and the ordering reproduces on a second state space with a different oracle. Whiskers are one s.d. over seven seeds; arms with no whisker have none at this precision.*

On **SynthFrag**, raw descriptors and an end-to-end MLP policy are indistinguishable from a random library screen at $0.500$. A self-predictive latent reaches $0.400$. The kernel-aligned latent reaches $0.279$ — a **44% reduction** against the self-predictive baseline — while recovering $10.1$ of 13 planted modes against the self-predictive latent's $6.7$.

On **ChemFrag**, the same ordering holds against a different oracle: uniform screen $0.430$, self-predictive JEPA $0.264$, kernel-aligned $0.157$ — a **40% reduction**.

The conformer-swap response $\Delta$, which measures how much the latent geometry moves when the nuisance conformer is resampled, falls from $3.27$ to $0.66$ on SynthFrag (a $5.2\times$ cut). **That is invariance and not collapse**, and the thing that distinguishes the two is the linear-probe $R^2$, which does *not* fall with it: $0.71 \to 0.74$. A representation that had simply discarded structure would have given up the probe as well.

One control earns its place here. Caching conformers instead of resampling them raises $\Delta$ from $0.32$ to $0.40$ on ChemFrag, which is the sign that the response is measuring conformer nuisance rather than an artefact of the estimator. Had caching left $\Delta$ unchanged, the whole readout would have been meaningless.

## Two negative ablations

Both of these belong in the body rather than in a limitations paragraph, because each one narrows what the paper can claim.

**The full system is statistically indistinguishable from plain kernel alignment.** On ChemFrag: $0.159 \pm 0.007$ against $0.157 \pm 0.010$. What carries the result is the *act of specifying* the latent geometry with a teacher kernel. The particular channel composition on top of it is not separately identified by total variation on this benchmark, and I would rather say so than attribute the gain to the whole construction.

**Removing the one fully specified, tempered channel improves every readout I track.** Dropping the C2 pharmacophore channel gives TV $0.141$, probe $R^2$ $0.89$, and $\Delta$ $0.17$ — against a registered expectation that it would degrade all three. The method's strength is alignment; the channel design is a tuning surface, not a load-bearing part of the argument.

### Training loss does not track sampling accuracy

This is the finding I expect to matter furthest beyond this paper. The end-to-end MLP policy attains the **lowest trajectory-balance loss of any arm** — $0.056$ at the end of the logged window, against $0.170$ for the aligned latent and $0.318$ for the self-predictive one — and the **worst distributional accuracy**, at TV $0.500$, no better than a random library screen.

Optimising the sampler's own objective harder, on a representation that does not carry the right structure, does not produce a better sampler. Loss and sampling quality are not interchangeable here. It is the cleanest evidence I have that the representation, not the sampler, is the binding constraint — and it is a warning about reading GFlowNet training curves as progress.

Separately: the aligned and self-predictive arms reach *comparable* training loss, so the TV gap between them is not an optimisation artefact either.

## Testing the rate law

The bound I advanced predicts that the conformer-swap response obeys

$$
\Delta^2 \;\asymp\; \sqrt{\varepsilon / n_0}, \qquad\text{so}\qquad \Delta \propto \varepsilon^{1/4}, \quad \Delta \propto n_0^{-1/4},
$$

with pre-registered target exponents $+0.25$ and $-0.25$. Here $\varepsilon$ is the realised spectral floor and $n_0 = n - 1 - m$ the residual dimension.

![Registered versus measured exponents of the spectral rate law](assets/img/posts/gate-exponents.svg)
*Figure 2. The pinned one-dimensional sweep holds $m$ fixed and moves $\varepsilon$ through $\alpha$; it cannot separate $\varepsilon$ from $n_0$, because $\mathrm{corr}(m, n_0) = -1$ exactly, by the identity $n_0 = n-1-m$. The three-predictor grid adds $\alpha$ and is identified.*

On the identified grid — 23 cells, 19 degrees of freedom, maximum VIF $1.32$ — the $n_0$ exponent is measured at $+0.2227$ with 95% CI $[-0.0553, +0.50]$, against a registered $-0.25$. **The sign is opposite, on an identified model. Further sampling will not move it.** On the pinned one-dimensional design, the $\varepsilon$ exponent comes out at $-0.164$ against a registered $+0.25$ — opposite again.

So I will state the consequence directly, because it is the finding rather than an embarrassment to be managed: *the effect in Figure 1 is real and reproduces on two oracles and two state spaces; the spectral rate law I offered to explain it is not supported by the data.*

One asymmetry is worth recording against my own interest. The specification pins the $\varepsilon$ test at fixed $m$, but $\varepsilon$ is never *assigned* — it is a measured response to $\alpha$ and $m$, and the only control that moves it at fixed $m$ is $\alpha$, which also reaches $\Delta$ by a second path. **The pinned design therefore cannot test the prediction it was written for.** On the identified grid the same data give the predicted sign for $\varepsilon$, $+0.7255$, though with an interval far wider than the registered one. I report both rows and have not revised the specification after seeing either.

## The 27 registered comparisons

Had the exponents not been registered in advance, the one-dimensional sweep's $-0.1642$ would have been easy to read as weak support. Instead it is a refutation, and the two readings are not separable after the fact — which is the whole argument for paying the cost up front.

Of the 27 registered comparisons, 11 are **undecided**, and I group rather than individually tabulate them because the grouping *is* the finding: the representational predictions are borne out, the mechanistic ones are not, and the designs that cannot decide are identified so that no weight is placed on them. Six of the undecided comparisons are paired contrasts whose intervals narrow as $1/\sqrt{n}$, and a larger pre-committed replication is in progress with the expected direction of each recorded before it started — so that an outcome *better* than predicted would itself be something to examine. Four are terminal at the pinned four-point design and will not be decided by more sampling: that design retains two residual degrees of freedom, giving $t_{\mathrm{crit}} = 4.3027$ and a variance interval spanning a factor of $145.7$. I report the interval and decline to read a point estimate from it.

Two pieces of discipline are visible throughout and are worth one mention. BLAS threading is pinned to one thread per process — without which the realised rank of the teacher kernel falls from 48 to 47 and the rank-sweep slope moves by $72.5\%$. And the well-posedness boundary shows up in the data rather than being asserted: tempering is well posed only while $m \le \mathrm{rank}(CKC)$, the realised rank of $CKC$ sits at 46–48 regardless of the requested $m$, so $m = 48$ sits on the boundary and is *refused* on some draws. Those refusals are not missing data. They are the condition operating as specified, and they are plotted as such.

## Claims and limitations

**Can.** Specifying the latent geometry with a teacher kernel, rather than leaving it to self-prediction, produces a representation on which an amortised sampler is substantially more accurate: 44% TV reduction on SynthFrag, 40% on ChemFrag, reproduced on two different oracles and two different state spaces, with mode recovery rising from $6.7$ to $10.1$ of 13. The invariance is real rather than degenerate, and the conformer-cache control confirms $\Delta$ measures what it is supposed to.

**Cannot.** The rate law offered to explain the mechanism. Nor can I attribute the gain to the full construction, since on ChemFrag the full system is within noise of plain kernel alignment and removing the one fully specified tempered channel improves every tracked readout.

**Cannot yet.** Anything about physics. Both benchmarks use stand-in oracles by design — a planted affinity function and a pharmacophore surrogate. The biological programme has not run, for two independent reasons: the ordering rule forbids oracle spend until the synthetic benchmarks support the mechanism, which they do not; and the molecular harness is not yet implemented. Nineteen of the 22 biological claims require no oracle call at all and are reachable once the harness exists. I would rather report a shut gate than a result that discipline was there to protect.

## Next steps

Three things, in order:

1. Complete the pre-committed replication at the larger seed count.
2. Implement the molecular harness and the experiments that need no oracle call.
3. **Rebuild the theoretical account of $\Delta$ around the measured exponents rather than the predicted ones.**

The third is the real open problem. The invariance is robust and reproducible, and it currently has no correct explanation.

*Comments and criticism welcome by [email](mailto:nadhir.hassen@adelaide.edu.au).*
