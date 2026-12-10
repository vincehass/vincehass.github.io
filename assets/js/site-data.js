/* =====================================================================
   SITE DATA — the single place to edit your content.
   Pages (home, publications, cv, blog, command palette) render from here.
   ===================================================================== */

window.SITE = {
  firstName: "Nadhir",
  lastName: "Hassen",
  suffix: "Ph.D.",
  tagline: "Machine Learning Researcher",
  interests: ["World Models", "Reinforcement Learning", "Graph Theory", "Generative Flow Networks"],
  affiliation: ["Australian Institute for Machine Learning", "Adelaide University"],
  email: "nadhir.hassen@adelaide.edu.au",
  scholar: "https://scholar.google.com/citations?user=gpo1gEUAAAAJ&hl=en",
  github: "https://github.com/vincehass",
  linkedin: "",            // TODO: e.g. "https://www.linkedin.com/in/<your-handle>/" (icon hidden while empty)
  twitter: "",             // optional, e.g. "https://x.com/<handle>"
  cvPdf: "assets/pdf/CV_Postdoc.pdf",
  photo: "assets/img/profile.jpg", // drop your photo here; an "NH" monogram shows until then
  lastUpdated: "December 10, 2026",
};

/* ---------------------------------------------------------------------
   Blog posts: list the Markdown files in /posts. Title, date, tags,
   summary and reading time are read from each file's front matter.
   Add a new post = drop the .md file in /posts + add one line here.
   --------------------------------------------------------------------- */
window.POSTS = [
  "specwm-synthetic-gate.md",
  "platonic-jepa-biology.md",
  "multi-step-diffusion-gflownets.md",
  "kernel-specified-world-models.md",
  "factorised-sequence-models.md",
  "masked-states-credit-assignment.md",
];

/* ---------------------------------------------------------------------
   Work in progress: shown on the home page with a small preview image.
   `thumb` is any image in assets/img/thumbs/; `href` is where it links.
   `date` is the month the project opened (shown as a small chip).
   --------------------------------------------------------------------- */
window.WORK_IN_PROGRESS = [
  {
    title: "Platonic Joint-Embedding Predictive World Models for Biology via Generative Flow Networks",
    status: "In progress",
    venue: "Manuscript in preparation",
    date: "Dec 2026",
    thumb: "assets/img/thumbs/platonic.svg",
    href: "post.html?post=platonic-jepa-biology",
    text: "Any frozen biological foundation encoder — ESM-2, Boltz-2, scGPT — imposes an exact spectral alignment ceiling kₚ on what a world model built on top of it can represent. The project proves that ceiling, proves every anchor admits a Platonic Flow Kernel that attains it, and shows cross-modal alignment then reduces to a single closed-form linear map fitted on roughly ten paired examples. Five biological design tasks — small molecules, peptides, RNA, cell perturbation and resistance prediction — are unified inside one latent space.",
  },
  {
    title: "Kernel-Specified World Models for Structure-Based Molecule Generation (SpecWM-GFN)",
    status: "Under review",
    venue: "Double-blind review",
    date: "Nov 2026",
    thumb: "assets/img/thumbs/specwm.svg",
    href: "post.html?post=kernel-specified-world-models",
    text: "Replaces the generic self-supervised objective in structure-based design with a multi-channel biochemical teacher kernel that explicitly defines the latent geometry. A single tempered kernel jointly governs conformer invariance, the sampler's total-variation floor, uncertainty calibration and closed-loop stability. Two pre-registered benchmarks gate a biological programme across three kinases and three class A GPCRs. The synthetic gate has now been run: alignment cuts total variation by 44% and 40%, and the spectral rate law advanced to explain it is refuted.",
  },
  {
    title: "Multistep diffu-GFN: Trajectory Balance on the Unmasking DAG",
    status: "Under review",
    venue: "Double-blind review",
    date: "Oct 2026",
    thumb: "assets/img/thumbs/msdiffu.svg",
    href: "post.html?post=multi-step-diffusion-gflownets",
    text: "Reward-proportional fine-tuning of masked diffusion language models is blocked by exact sequence likelihoods that average over L! unmasking orders. Formulating any-order unmasking directly as a GFlowNet over a DAG of partially revealed sequences, and applying trajectory balance with an order-prior backward policy, cancels the schedule probability and leaves only per-step denoiser conditionals — surrogate-free, order-invariant on strictly positive rewards, KL-bounded by the training residual, and generalising cleanly to K blocks.",
  },
  {
    title: "Factorised Sequence Models: Latent Trajectory Balance for Masked Diffusion Models",
    status: "Under review",
    venue: "Double-blind review",
    date: "Sep 2026",
    thumb: "assets/img/thumbs/factorised.svg",
    href: "post.html?post=factorised-sequence-models",
    text: "The diagonal Gaussian head used for latent-space trajectory balance represents only rewards that are additive across sequence positions. That creates an irreducible error floor independent of network width — and one you can compute from the reward and the encoder before training anything. On 138 cyclic gramicidin S analogues, the tight variance in antibacterial potency lies outside the representable class.",
  },
  {
    title: "Abstract Planning for Unmasked Molecular DAGs",
    status: "In progress",
    venue: "Manuscript in preparation",
    date: "Aug 2026",
    thumb: "assets/img/thumbs/planning.svg",
    href: "post.html?post=masked-states-credit-assignment",
    text: "Abstract planning framed as value estimation over a hierarchy of masked states, rather than over complete objects. A coarse level of the hierarchy proposes which region of the unmasking DAG to enter; a fine level fills it in. Applied to molecule generation, where the useful abstractions are scaffolds and the fine level is fragment assembly.",
  },
];

/* ---------------------------------------------------------------------
   News (newest first). HTML is allowed in `text`.
   --------------------------------------------------------------------- */
window.NEWS = [
  { date: "Dec 2026", text: "Interim experimental report for <b>SpecWM-GFN</b> is out: kernel alignment cuts total variation to the reward-proportional law by <b>44%</b> on SynthFrag and <b>40%</b> on ChemFrag, while the pre-registered spectral rate law is <b>refuted</b> on the only identified design. <a href=\"post.html?post=specwm-synthetic-gate\">Read the write-up</a>." },
  { date: "Dec 2026", text: "New project: <b>Platonic Joint-Embedding Predictive World Models for Biology via Generative Flow Networks</b> — an exact spectral alignment ceiling for frozen biological foundation encoders, and five design tasks in one latent space." },
  { date: "Nov 2026", text: "<b>Kernel-Specified World Models for Structure-Based Molecule Generation</b> submitted; manuscript under double-blind review." },
  { date: "Oct 2026", text: "<b>Multistep diffu-GFN: Trajectory Balance on the Unmasking DAG</b> submitted; manuscript under double-blind review." },
  { date: "Sep 2026", text: "<b>Factorised Sequence Models: Latent Trajectory Balance for Masked Diffusion Models</b> submitted; manuscript under double-blind review." },
  { date: "Aug 2026", text: "Serving as <b>Conference Committee Chair for AAAI 2027</b>." },
  { date: "Jul 2026", text: "Recognised as a <b>Silver Reviewer</b> at <b>ICML 2026</b>." },
  { date: "May 2026", text: "<b>Spectral GFlowNets</b>, a frequency-domain framework for stochastic generative modeling, accepted at <b>ICML 2026</b>." },
  { date: "Apr 2026", text: "Preprint <em>When local amplification predicts downstream sensitivity in neural networks</em> is out on <a href=\"https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7624318\">SSRN</a>." },
  { date: "Dec 2025", text: "🏆 <b>Flow-Selectivity SSM</b> received <b>The Redding Award</b> (Best Contribution to the Science of Pattern Recognition) at <b>DICTA 2025</b>, sponsored by the Defence Science and Technology Group." },
  { date: "Sep 2025", text: "<b>Adaptive Quantization in Generative Flow Networks</b> for probabilistic sequential prediction accepted at <b>NeurIPS 2025</b>." },
  { date: "2024", text: "<b>Lag-Llama</b>, a foundation model for probabilistic time series forecasting, accepted at <b>ICML 2024</b>." },
  { date: "2023", text: "Joined <b>Morgan Stanley × Mila</b> as an ML Research Intern, working on scaling laws and diffusion models for masked time series." },
];

/* ---------------------------------------------------------------------
   Publications (newest first). Fields:
   title, authors[], venue (badge), venueFull, year, status, award,
   abstract, arxiv, pdf, code, website, tags[], selected
   Your own name is detected via SITE.lastName and highlighted.
   --------------------------------------------------------------------- */
window.VENUE_COLORS = {
  ICML: "#1f5aa6",
  NeurIPS: "#7b3fa0",
  AISTATS: "#2e7d4f",
  TMLR: "#00796b",
  JMLR: "#00695c",
  DICTA: "#c0612b",
  AAAI: "#b0273d",
  SSRN: "#5f6b7a",
  Review: "#4a4a55",
};

window.PUBLICATIONS = [
  {
    id: "hassen2027factorised",
    title: "Factorised Sequence Models: Latent Trajectory Balance for Masked Diffusion Models",
    authors: ["N. Hassen", "J. W. Verjans"],
    venue: "Review",
    venueFull: "Manuscript under double-blind review",
    year: 2027,
    abstract: "Latent-space trajectory balance trains a GFlowNet over masked diffusion by placing a diagonal Gaussian head on a latent summary of the sequence rather than on the sequence itself. We show that this head represents only rewards that are additive across sequence positions. The restriction creates an irreducible error floor that is independent of network width, so it cannot be removed by scaling the model, and that can be computed from the reward and the encoder before training begins. On 138 cyclic gramicidin S analogues we show that the tight variance in antibacterial potency lies outside the representable class, which makes the floor a pre-training feasibility test for a design campaign rather than a post-hoc diagnosis.",
    tags: ["Masked Diffusion", "GFlowNets", "Biology", "Representation"],
    selected: true,
  },
  {
    id: "hassen2027specwm",
    title: "Kernel-Specified World Models for Structure-Based Molecule Generation",
    authors: ["N. Hassen", "J. W. Verjans"],
    venue: "Review",
    venueFull: "Manuscript under double-blind review",
    year: 2027,
    abstract: "Structure-based molecule design puts a learned representation between a generator and a slow, accurate oracle, and leaves that representation to whatever a generic self-supervised objective produces. We replace it with a multi-channel biochemical teacher kernel that explicitly defines the latent geometry, built from oracle affinity with an interaction fingerprint, a label-Gram term, an ensemble-averaged pharmacophore, and a two-scale trajectory term. We show that a single tempered kernel jointly governs four quantities usually treated separately: conformer invariance, the sampler's total-variation floor relative to the reward-proportional law, uncertainty calibration, and closed-loop stability. The claims are accompanied by two pre-registered benchmarks and a biological programme across three kinases and three class A GPCRs.",
    tags: ["GFlowNets", "World Models", "Molecules", "Kernels"],
    selected: true,
  },
  {
    id: "hassen2027multistep",
    title: "Multistep diffu-GFN: Trajectory Balance on the Unmasking DAG",
    authors: ["N. Hassen", "J. W. Verjans"],
    venue: "Review",
    venueFull: "Manuscript under double-blind review",
    year: 2027,
    abstract: "Reward-proportional fine-tuning of masked diffusion language models is obstructed by exact sequence likelihoods that average over L! unmasking orders, which typically forces reliance on an ELBO or a one-pass surrogate. We formulate any-order unmasking directly as a GFlowNet over a DAG of partially revealed sequences. Applying trajectory balance with an order-prior backward policy cancels the schedule probability and requires only per-step denoiser conditionals, and the construction generalises cleanly to K blocks. We prove the objective is surrogate-free for Gibbs sampling, order-invariant for single-token blocks on strictly positive rewards, and bounded in KL divergence by the training residual plus a measurable reference-coherence term. We establish block-level exactness conditions for K < L, with a product-measure floor at K = 1, and use learned state flows to isolate per-token credit. A pre-registered protocol covers synthetic, molecule-perturbation, RNA-design and QM9 testbeds.",
    tags: ["Masked Diffusion", "GFlowNets", "Credit Assignment", "Biology"],
    selected: true,
  },
  {
    id: "hassen2026spectral",
    title: "Spectral GFlowNets: A Frequency-Domain Framework for Stochastic Generative Modeling",
    authors: ["N. Hassen", "J. W. Verjans"],
    venue: "ICML",
    venueFull: "International Conference on Machine Learning (ICML)",
    year: 2026,
    arxiv: "2612.11033",
    abstract: "", // TODO: paste abstract
    tags: ["GFlowNets", "Time Series"],
    selected: true,
  },
  {
    id: "porter2026local",
    title: "When Local Amplification Predicts Downstream Sensitivity in Neural Networks",
    authors: ["A. Porter", "N. Hassen", "H. Saratchandran", "Z. Liao", "J. Verjans", "A. Van Den Hengel"],
    venue: "SSRN",
    venueFull: "SSRN Preprint",
    year: 2026,
    website: "https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7624318",
    abstract: "",
    tags: ["Deep Learning Theory"],
  },
  {
    id: "hassen2025flowselectivity",
    title: "Flow-Selectivity SSM: A Generative State-Space Model with History-Aware GFlowNet Policies",
    authors: ["N. Hassen", "J. W. Verjans"],
    venue: "DICTA",
    venueFull: "International Conference on Digital Image Computing: Techniques and Applications (DICTA)",
    year: 2025,
    award: "The Redding Award — Best Contribution to the Science of Pattern Recognition (Best Paper), sponsored by the Defence Science and Technology Group.",
    website: "https://ieeexplore.ieee.org/abstract/document/11302450",
    abstract: "",
    tags: ["GFlowNets", "Time Series"],
    selected: true,
  },
  {
    id: "hassen2025adaptive",
    title: "Adaptive Quantization in Generative Flow Networks for Probabilistic Sequential Prediction",
    authors: ["N. Hassen", "Z. Zhang", "J. W. Verjans"],
    venue: "NeurIPS",
    venueFull: "Advances in Neural Information Processing Systems (NeurIPS)",
    year: 2025,
    arxiv: "2612.03658",
    abstract: "",
    tags: ["GFlowNets", "Time Series"],
    selected: true,
  },
  {
    id: "rasul2024lagllama",
    title: "Lag-Llama: Towards Foundation Models for Probabilistic Time Series Forecasting",
    authors: ["K. Rasul", "A. Ashok", "A. R. Williams", "H. Ghonia", "R. Bhagwatkar", "A. Khorasani", "M. J. Darvishi Bayazi", "G. Adamopoulos", "R. Riachi", "N. Hassen", "M. Biloš", "S. Garg", "A. Schneider", "N. Chapados", "A. Drouin", "V. Zantedeschi", "Y. Nevmyvaka", "I. Rish"],
    venue: "ICML",
    venueFull: "International Conference on Machine Learning (ICML)",
    year: 2024,
    arxiv: "2310.08278",
    code: "https://github.com/time-series-foundation-models/lag-llama",
    abstract: "Foundation models have shifted machine learning through strong zero-shot and few-shot generalisation, but progress on time series forecasting has lagged behind language and vision. We present Lag-Llama, a general-purpose foundation model for univariate probabilistic time series forecasting built on a decoder-only transformer that uses lags as covariates. Pretrained on a large, diverse corpus of time series from several domains, Lag-Llama shows strong zero-shot generalisation on unseen downstream datasets, and when fine-tuned on small fractions of them reaches state-of-the-art performance, making it the best general-purpose model on average.",
    tags: ["Time Series", "Foundation Models"],
    selected: true,
  },
  {
    id: "liu2023gflowout",
    title: "GFlowOut: Dropout with Generative Flow Networks",
    authors: ["D. Liu", "M. Jain", "B. Dossou", "Q. Shen", "S. Lahlou", "A. Goyal", "N. Malkin", "C. Emezue", "D. Zhang", "N. Hassen", "X. Ji", "K. Kawaguchi", "Y. Bengio"],
    venue: "ICML",
    venueFull: "International Conference on Machine Learning (ICML)",
    year: 2023,
    arxiv: "2210.12928",
    abstract: "Bayesian inference offers principled tools for poor calibration, generalisation and data inefficiency in neural networks, but scaling it to large architectures needs restrictive approximations. Monte Carlo Dropout is a cheap approximation, and recent work treats the dropout mask as a latent variable inferred with variational inference. Such methods struggle because the posterior over masks can be highly multi-modal, and because sample-dependent information and correlations among masks are hard to exploit. We propose GFlowOut, which uses Generative Flow Networks (GFlowNets) to learn the posterior distribution over dropout masks. GFlowOut yields predictive distributions that generalise better to out-of-distribution data and uncertainty estimates that improve downstream performance.",
    tags: ["GFlowNets", "Bayesian Deep Learning"],
    selected: true,
  },
  {
    id: "hassen2021approximate",
    title: "Approximate Bayesian Optimisation for Neural Networks",
    authors: ["N. Hassen", "I. Rish"],
    venue: "AAAI",
    venueFull: "AAAI Conference on Artificial Intelligence",
    year: 2021,
    arxiv: "2108.12461",
    abstract: "",
    tags: ["Bayesian Deep Learning"],
  },
  {
    id: "bouthillier2020async",
    title: "Asynchronous Distributed Hyperparameter Optimization",
    authors: ["X. Bouthillier", "L. Dong", "C. Beckham", "N. Hassen"],
    venue: "JMLR",
    venueFull: "Journal of Machine Learning Research (JMLR)",
    year: 2020,
    abstract: "",
    tags: ["Optimisation"],
  },
];
