/* =====================================================================
   SITE DATA — the single place to edit your content.
   Pages (home, publications, cv, blog, command palette) render from here.
   ===================================================================== */

window.SITE = {
  firstName: "Nadhir",
  lastName: "Hassen",
  suffix: "Ph.D.",
  tagline: "Machine Learning Researcher",
  interests: ["Generative Flow Networks", "Masked Diffusion Models", "Probabilistic Inference"],
  affiliation: ["Australian Institute for Machine Learning", "Adelaide University"],
  email: "nadhir.hassen@adelaide.edu.au",
  scholar: "https://scholar.google.com/citations?user=gpo1gEUAAAAJ&hl=en",
  github: "https://github.com/vincehass",
  linkedin: "",            // TODO: e.g. "https://www.linkedin.com/in/<your-handle>/" (icon hidden while empty)
  twitter: "",             // optional, e.g. "https://x.com/<handle>"
  cvPdf: "assets/pdf/nadhir-hassen-cv.pdf",
  photo: "assets/img/profile.jpg", // drop your photo here; an "NH" monogram shows until then
  lastUpdated: "November 29, 2026",
};

/* ---------------------------------------------------------------------
   Blog posts: list the Markdown files in /posts. Title, date, tags,
   summary and reading time are read from each file's front matter.
   Add a new post = drop the .md file in /posts + add one line here.
   --------------------------------------------------------------------- */
window.POSTS = [
  "multi-step-diffusion-gflownets.md",
  "kernel-specified-world-models.md",
  "masked-states-credit-assignment.md",
];

/* ---------------------------------------------------------------------
   Work in progress: shown on the home page with a small preview image.
   `thumb` is any image in assets/img/thumbs/; `href` is where it links.
   --------------------------------------------------------------------- */
window.WORK_IN_PROGRESS = [
  {
    title: "Kernel-Specified World Models for Structure-Based Molecule Generation",
    status: "Under review",
    venue: "ICLR 2027",
    thumb: "assets/img/thumbs/specwm.svg",
    href: "post.html?post=kernel-specified-world-models",
    text: "A teacher kernel built from oracle affinity, interaction fingerprints, pharmacophore geometry and assembly order specifies the latent geometry of a closed design loop — and then also bounds the sampler's distance from reward-proportionality, calibrates its pessimism, and decides whether the loop is stable.",
  },
  {
    title: "Multi-Step Diffusion GFlowNets: Block-Wise Trajectory Balance",
    status: "Under review",
    venue: "ICLR 2026",
    thumb: "assets/img/thumbs/msdiffu.svg",
    href: "post.html?post=multi-step-diffusion-gflownets",
    text: "Training a GFlowNet on the K-step parallel decoding process a masked diffusion model already runs makes the sampler's probability exact and turns K into a cost dial. The main result prices every setting of that dial: the dependence the target creates within decoding steps, computable before training.",
  },
  {
    title: "Abstract Planning for Unmasked Molecular DAGs",
    status: "In progress",
    venue: "TMLR submission",
    thumb: "assets/img/thumbs/planning.svg",
    href: "publications.html#pub-hassen2027abstract",
    text: "Abstract planning as value estimation over a hierarchy of masked states, applied to molecule generation.",
  },
];

/* ---------------------------------------------------------------------
   News (newest first). HTML is allowed in `text`.
   --------------------------------------------------------------------- */
window.NEWS = [
  { date: "Oct 2026", text: "Submitted <b>Multi-Step Trajectory Balance for Masked Diffusion Models</b> (sampling K-block DAGs for Seq-RNA data) to <b>AISTATS 2027</b>." },
  { date: "Sep 2026", text: "Two papers under review at <b>TMLR</b>: <em>Abstract Planning for Unmasked Molecular DAGs</em> and <em>Latent Trajectory Balance on the Block Graph of a Masked Diffusion Model</em>." },
  { date: "Aug 2026", text: "Serving as <b>Conference Committee Chair for AAAI 2027</b>." },
  { date: "Jul 2026", text: "Recognised as a <b>Silver Reviewer</b> at <b>ICML 2026</b>." },
  { date: "May 2026", text: "<b>Spectral GFlowNets</b>, a frequency-domain framework for stochastic generative modeling, accepted at <b>ICML 2026</b>." },
  { date: "Apr 2026", text: "Preprint <em>When local amplification predicts downstream sensitivity in neural networks</em> is out on <a href=\"https://ssrn.com/abstract=7624318\">SSRN</a>." },
  { date: "Dec 2025", text: "🏆 <b>Flow-Selectivity SSM</b> received <b>The Redding Award</b> (Best Contribution to the Science of Pattern Recognition) at <b>DICTA 2025</b>, sponsored by the Defence Science and Technology Group." },
  { date: "Sep 2025", text: "<b>Adaptive Quantization in Generative Flow Networks</b> for probabilistic sequential prediction accepted at <b>NeurIPS 2025</b>." },
  { date: "2024", text: "Joined <b>Intact × Mila</b> as an ML Engineer Intern, working on long-term customer retention with constrained MDPs." },
  { date: "2024", text: "<b>Lag-Llama</b>, a foundation model for probabilistic time series forecasting, accepted at <b>ICML 2024</b>." },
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
  DICTA: "#c0612b",
  AAAI: "#b0273d",
  SSRN: "#5f6b7a",
};

window.PUBLICATIONS = [
  {
    id: "hassen2027abstract",
    title: "Abstract Planning for Unmasked Molecular DAG",
    authors: ["N. Hassen", "J. W. Verjans"],
    venue: "TMLR",
    venueFull: "Transactions on Machine Learning Research (TMLR)",
    year: 2027,
    status: "Under review",
    abstract: "Abstract planning framed as value estimation over a hierarchy of masked states, applied to molecule generation.",
    tags: ["Masked Diffusion", "GFlowNets", "Molecules"],
  },
  {
    id: "hassen2027latent",
    title: "Latent Trajectory Balance on the Block Graph of a Masked Diffusion Model",
    authors: ["N. Hassen", "J. W. Verjans"],
    venue: "TMLR",
    venueFull: "Transactions on Machine Learning Research (TMLR)",
    year: 2027,
    status: "Under review",
    abstract: "Trajectory balance on the block graph of a masked diffusion model, with a conditional density on a vector state and a kernel on the parents of that same graph, with an application to Gramicidin S drug resistance.",
    tags: ["Masked Diffusion", "GFlowNets", "Biology"],
  },
  {
    id: "hassen2027multistep",
    title: "Multi-Step Trajectory Balance for Masked Diffusion Models: Sampling K-Block DAG for Seq-RNA",
    authors: ["N. Hassen", "J. W. Verjans"],
    venue: "AISTATS",
    venueFull: "International Conference on Artificial Intelligence and Statistics (AISTATS)",
    year: 2027,
    status: "Under review",
    abstract: "Multi-step trajectory balance for masked diffusion models, used to sample K-block DAGs on sequencing RNA (Seq-RNA) data.",
    tags: ["Masked Diffusion", "GFlowNets", "Biology"],
  },
  {
    id: "hassen2026spectral",
    title: "Spectral GFlowNets: A Frequency-Domain Framework for Stochastic Generative Modeling",
    authors: ["N. Hassen", "J. W. Verjans"],
    venue: "ICML",
    venueFull: "International Conference on Machine Learning (ICML)",
    year: 2026,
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
    website: "https://ssrn.com/abstract=7624318",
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
    abstract: "",
    tags: ["GFlowNets", "Time Series"],
    selected: true,
  },
  {
    id: "rasul2024lagllama",
    title: "Lag-Llama: Towards Foundation Models for Probabilistic Time Series Forecasting",
    authors: ["K. Rasul", "A. Ashok", "A. R. Williams", "H. Ghonia", "N. Hassen", "I. Rish"],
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
    authors: ["D. Liu", "M. Jain", "B. Dossou", "S. Lahlou", "N. Hassen", "Y. Bengio"],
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
    abstract: "",
    tags: ["Bayesian Deep Learning"],
  },
];
