/**
 * ============================================================================
 * PORTFOLIO DATA CONFIGURATION — SAGAR GUPTA
 * ============================================================================
 * Single source of truth for the Scrollytelling Monograph portfolio:
 * Profile, Skills, Projects (with real code snippets), and verified Certificates.
 */

window.PORTFOLIO_DATA = {
  profile: {
    name: "Sagar Gupta",
    monogram: "SG",
    title: "Python Developer & Aspiring Data Scientist",
    tagline:
      "Building AI-powered tools, FastAPI backends, automated analytics pipelines, and interactive dashboards.",
    bio:
      "I am a BCA student at IGNOU (Delhi) focused on turning raw data into clear decisions and practical Python software. My toolkit spans Python, SQL, Pandas, Polars, NumPy, PyTorch, FastAPI, Streamlit, Power BI, Excel, and Tableau — alongside C, C++, and foundational web technologies (HTML5, CSS3, JavaScript).",
    location: "Delhi, India",
    availability: "Open to Internships & Entry-Level Roles",
    email: "sagar.g0712@gmail.com",
    github: "https://github.com/SagarGupta0712",
    linkedin: "https://www.linkedin.com/in/sagar-gupta",
    resumeUrl: "./Sagar_Gupta_Resume.pdf",
    targetRoles: [
      "Data Analyst",
      "AI / ML Analyst",
      "Python Developer",
      "Data Scientist",
      "ML / AI Engineer"
    ],
    statsHighlights: [
      { label: "Primary Language", value: "Python • SQL" },
      { label: "Data & BI Stack", value: "Pandas • Polars • Power BI • Tableau" },
      { label: "ML & AI", value: "PyTorch • Gemini • Groq • Whisper" },
      { label: "APIs & Apps", value: "FastAPI • Streamlit • MySQL • C/C++" }
    ],
    education: [
      {
        degree: "Bachelor of Computer Applications (BCA_NEW)",
        institution: "Indira Gandhi National Open University (IGNOU), Delhi, India",
        period: "July 2024 — July 2027",
        gpa: "Pursuing",
        coursework: [
          "Data Structures & Algorithms",
          "Database Management Systems (DBMS)",
          "Probability & Statistics",
          "Linear Algebra",
          "Machine Learning Fundamentals",
          "Python Programming"
        ]
      }
    ]
  },

  /* --------------------------------------------------------------------------
     SKILLS DATA (Drives the Skill Galaxy, Bipartite Links & Skill List)
     -------------------------------------------------------------------------- */
  skills: {
    radarDomains: [
      { label: "Python Ecosystem", score: 90 },
      { label: "Data Wrangling (Pandas/Polars)", score: 86 },
      { label: "SQL & Databases (MySQL/SQLite)", score: 83 },
      { label: "ML & AI Apps (PyTorch/LLMs)", score: 80 },
      { label: "BI & Dashboards (Power BI/Tableau/Excel)", score: 84 },
      { label: "Systems & DSA (C/C++)", score: 74 }
    ],

    items: [
      {
        name: "Python",
        category: "Languages & Systems",
        proficiency: 90,
        level: "Strong",
        note: "Primary language for data analysis, FastAPI backends, automation, AI pipelines, and Streamlit apps."
      },
      {
        name: "SQL",
        category: "Data Analytics",
        proficiency: 84,
        level: "Strong",
        note: "Analytical queries, joins, aggregations, filtering, and business metric reporting."
      },
      {
        name: "Pandas",
        category: "Data Analytics",
        proficiency: 88,
        level: "Strong",
        note: "Data cleaning, missing-value handling, deduplication, EDA, and tabular parsing."
      },
      {
        name: "Polars",
        category: "Data Analytics",
        proficiency: 76,
        level: "Proficient",
        note: "High-speed lazy DataFrame transformations for larger analytical datasets."
      },
      {
        name: "NumPy",
        category: "Data Science & ML",
        proficiency: 84,
        level: "Strong",
        note: "Vectorized numerical computing, arrays, and statistical calculations."
      },
      {
        name: "PyTorch",
        category: "Data Science & ML",
        proficiency: 74,
        level: "Proficient",
        note: "Tensors, neural network fundamentals, and deep learning workflows in Python."
      },
      {
        name: "FastAPI",
        category: "Python / Streamlit",
        proficiency: 85,
        level: "Strong",
        note: "REST APIs with Pydantic validation, JWT authentication, and AI/analytics service routing."
      },
      {
        name: "Streamlit",
        category: "Python / Streamlit",
        proficiency: 84,
        level: "Strong",
        note: "Interactive Python dashboards, observability UIs, and local ML web apps."
      },
      {
        name: "MySQL",
        category: "Data Analytics",
        proficiency: 80,
        level: "Proficient",
        note: "Relational schema design, CRUD operations, and SQL-backed applications."
      },
      {
        name: "SQLite",
        category: "Python / Streamlit",
        proficiency: 82,
        level: "Strong",
        note: "Embedded persistence for user sessions, feedback stores, and analytics dashboards."
      },
      {
        name: "Power BI",
        category: "Data Analytics",
        proficiency: 80,
        level: "Proficient",
        note: "Interactive business intelligence reports and KPI visual storytelling."
      },
      {
        name: "Tableau",
        category: "Data Analytics",
        proficiency: 79,
        level: "Proficient",
        note: "Visual dashboards exploring monthly trends and regional profitability."
      },
      {
        name: "Excel",
        category: "Data Analytics",
        proficiency: 83,
        level: "Strong",
        note: "Formulas, functions, pivot summaries, and spreadsheet data preparation."
      },
      {
        name: "Matplotlib",
        category: "Data Analytics",
        proficiency: 82,
        level: "Strong",
        note: "Exploratory plots, trend lines, and clear visual communication of findings."
      },
      {
        name: "C",
        category: "Languages & Systems",
        proficiency: 72,
        level: "Proficient",
        note: "Core procedural programming, memory fundamentals, and problem solving."
      },
      {
        name: "C++",
        category: "Languages & Systems",
        proficiency: 76,
        level: "Proficient",
        note: "Object-oriented programming, STL, and data structures & algorithms."
      },
      {
        name: "HTML5",
        category: "Web Development",
        proficiency: 58,
        level: "Foundational",
        note: "Learned in early college coursework; used for clean semantic layouts and portfolios."
      },
      {
        name: "CSS3",
        category: "Web Development",
        proficiency: 56,
        level: "Foundational",
        note: "Learned in early college coursework; Flexbox/Grid basics and responsive styling."
      },
      {
        name: "JavaScript",
        category: "Web Development",
        proficiency: 52,
        level: "Foundational",
        note: "Learned in early college coursework; DOM scripting and interactive chart UIs."
      }
    ]
  },

  /* --------------------------------------------------------------------------
     PROJECTS DATA (6 Flagship Projects + This Portfolio = 7 Real Builds)
     -------------------------------------------------------------------------- */
  projects: [
    {
      id: "proj-code-review-agent",
      title: "Self-Improving Code Review Agent",
      shortLabel: "Code Review Agent",
      category: "Data Science & ML",
      year: 2026,
      score: 95,
      metricLabel: "+33.3% Precision · -67% Noise",
      stack: ["Python", "FastAPI", "Streamlit", "SQLite", "NumPy"],
      summary:
        "Closed-loop AI code review system that reduces noisy PR comments via feedback memory retrieval, Bayesian threshold calibration per category, and automated negative-guideline distillation. Includes AST call-graph enrichment, hybrid BM25 + vector search, Streamlit observability dashboard, Docker setup, and an offline chronological replay harness (no future data leakage). Supports Gemini, Groq, Ollama, and offline mock modes.",
      githubUrl: "https://github.com/SagarGupta0712/self-improving-code-review-agent",
      demoUrl: "",
      codeSnippet: {
        lang: "PYTHON",
        filename: "src/learning/calibration.py",
        code: `for cat in CommentCategory:
    cat_name = cat.value
    observed_rate = acceptance_rates.get(cat_name, self.base_threshold)
    n_samples = counts.get(cat_name, 5)

    # Bayesian m-estimate smoothing toward the prior
    smoothed_rate = (
        (observed_rate * n_samples) + (self.base_threshold * self.prior_weight)
    ) / (n_samples + self.prior_weight)

    # Inverse adjustment: low acceptance raises threshold to suppress noise
    delta = self.sensitivity * (self.base_threshold - smoothed_rate)
    raw_tau = self.base_threshold + delta
    calibrated[cat_name] = round(
        max(self.min_threshold, min(self.max_threshold, raw_tau)), 4
    )`,
        result:
          "Offline chronological replay benchmark (strict temporal holdout): Precision rose from 66.7% → 100.0% (+33.3%), Recall 60.0% → 100.0%, and average noise dropped from 1.00 → 0.33 comments/PR (-67%) with full L1+L2+L3 loop enabled."
      }
    },
    {
      id: "proj-docmind",
      title: "DocuMind AI — Document Chat Platform",
      shortLabel: "DocuMind AI",
      category: "Data Science & ML",
      year: 2026,
      score: 92,
      metricLabel: "Gemini + Groq Fallback",
      stack: ["Python", "FastAPI", "Pandas", "SQLite", "JavaScript"],
      summary:
        "Full-stack AI document analysis and chat platform supporting PDF, DOCX, CSV, XLSX, and TXT uploads. Built with a FastAPI backend, Node.js/Express frontend layer, JWT authentication with bcrypt hashing, and SQLite session storage. Uses Google Gemini 2.0 Flash as the primary LLM with automatic Groq (LLaMA 3.1) fallback, plus pdfplumber, python-docx, and Pandas parsers for line-level text extraction and chart data.",
      githubUrl: "https://github.com/SagarGupta0712/Docmind",
      demoUrl: "",
      codeSnippet: {
        lang: "PYTHON / FASTAPI",
        filename: "backend/app.py",
        code: `"""
DocuMind AI Backend - FastAPI
AI: Google Gemini 2.0 Flash + Groq Llama-3.1 Fallback
Auth: JWT Authentication & SQLite
"""
import google.generativeai as genai
import pdfplumber, pandas as pd, docx as python_docx
from passlib.context import CryptContext
from jose import JWTError, jwt

try:
    from groq import Groq
except ImportError:
    Groq = None`,
        result:
          "Publicly deployed on GitHub with multi-format ingestion (PDF/DOCX/CSV/XLSX/TXT), bcrypt + JWT session security, line-level citation extraction, and dual-provider LLM reliability."
      }
    },
    {
      id: "proj-dataforge-pro",
      title: "DataForge Pro — Multi-Agent Analytics Platform",
      shortLabel: "DataForge Pro",
      category: "Data Analytics",
      year: 2026,
      score: 90,
      metricLabel: "4 AI Agents + Auto EDA",
      stack: ["Python", "FastAPI", "Pandas", "NumPy", "JavaScript"],
      summary:
        "Full-stack exploratory data analysis and multi-agent analytics platform pairing a FastAPI backend with a React + Vite + Chart.js interface. Automatically computes descriptive statistics, correlation matrices, histograms, and IQR-based outlier detection while orchestrating four specialized AI analysis agents.",
      githubUrl: "https://github.com/SagarGupta0712/dataforge-pro",
      demoUrl: "",
      codeSnippet: {
        lang: "PYTHON / PANDAS",
        filename: "backend/services/eda_service.py",
        code: `def _iqr_outlier_count(series: pd.Series) -> tuple[int, float]:
    q1, q3 = series.quantile(0.25), series.quantile(0.75)
    iqr = q3 - q1
    mask = (series < q1 - 1.5 * iqr) | (series > q3 + 1.5 * iqr)
    count = int(mask.sum())
    pct = round(count / len(series) * 100, 2) if len(series) else 0
    return count, pct`,
        result:
          "Automates numeric/categorical profiling, outlier percentages, histograms, and correlation matrices directly from uploaded CSV/Excel files into interactive Chart.js views."
      }
    },
    {
      id: "proj-dashboard-2",
      title: "Data Analyst Dashboard 2.0",
      shortLabel: "DA Dashboard 2.0",
      category: "Python / Streamlit",
      year: 2026,
      score: 88,
      metricLabel: "FastAPI + A/B Z-Test",
      stack: ["Python", "FastAPI", "Pandas", "SQLite", "JavaScript"],
      summary:
        "Analytics web application with a FastAPI + Pandas + SQLite backend supporting CSV/Excel/Parquet uploads and a React + Chart.js frontend. Tracks KPIs, customers, orders, campaigns, reports, and built-in two-proportion A/B testing statistical significance via an Abramowitz–Stegun normal CDF implementation.",
      githubUrl: "https://github.com/SagarGupta0712/data-analyst-dashboard",
      demoUrl: "",
      codeSnippet: {
        lang: "PYTHON / STATS",
        filename: "backend/app/services.py",
        code: `def calculate_z_test_significance(self, conv_a, vis_a, conv_b, vis_b):
    if vis_a <= 0 or vis_b <= 0:
        return 1.0, False
    pa, pb = conv_a / vis_a, conv_b / vis_b
    pooled_p = (conv_a + conv_b) / (vis_a + vis_b)
    if pooled_p <= 0 or pooled_p >= 1:
        return 1.0, False
    se = math.sqrt(pooled_p * (1 - pooled_p) * (1 / vis_a + 1 / vis_b))
    z_score = (pb - pa) / se
    p_val = 2 * (1.0 - self._normal_cdf(abs(z_score)))
    return round(p_val, 4), (p_val < 0.05)`,
        result:
          "Implements exact two-tailed A/B conversion significance testing with Abramowitz–Stegun normal CDF approximation (abs error < 7.5e-8) without heavy SciPy dependencies."
      }
    },
    {
      id: "proj-sales-analysis",
      title: "Sales Performance Analysis Pipeline",
      shortLabel: "Sales Analysis",
      category: "Data Analytics",
      year: 2026,
      score: 87,
      metricLabel: "Python + SQL + BI",
      stack: ["Python", "Pandas", "NumPy", "SQL", "Matplotlib", "Tableau"],
      summary:
        "End-to-end retail sales analysis pipeline structured with modular Python cleaning scripts, SQL business queries, and Jupyter exploratory notebooks. Standardizes headers, coerces dates, removes duplicates/nulls/negative sales, and surfaces monthly sales trends and region-wise profitability in Matplotlib and Tableau.",
      githubUrl: "https://github.com/SagarGupta0712/Sales-Analysis",
      demoUrl: "",
      codeSnippet: {
        lang: "PYTHON / PANDAS",
        filename: "src/data_cleaning.py",
        code: `df = pd.read_csv(RAW_DATA_PATH)
df.columns = df.columns.str.strip().str.replace(" ", "_")
df["Order_Date"] = pd.to_datetime(df["Order_Date"], errors="coerce")

df.drop_duplicates(inplace=True)
df.dropna(subset=["Sales", "Profit", "Order_Date"], inplace=True)
df = df[df["Sales"] > 0]  # Remove negative sales

df.to_csv(CLEAN_DATA_PATH, index=False)`,
        result:
          "Clean, reproducible ETL pipeline separating raw data, processed output, modular cleaning (`src/`), SQL queries (`SQL/sales_queries.sql`), and visual EDA notebooks."
      }
    },
    {
      id: "proj-shorts-clipper",
      title: "AI Shorts Clipper (Whisper + FFmpeg)",
      shortLabel: "AI Shorts Clipper",
      category: "Python / Streamlit",
      year: 2026,
      score: 85,
      metricLabel: "100% Local 9:16 Pipeline",
      stack: ["Python", "Streamlit", "NumPy"],
      summary:
        "Zero-cost, 100% local pipeline that converts long videos into captioned vertical (9:16) shorts using faster-whisper word-level transcription, FFmpeg rendering, and optional OpenCV face tracking. Ranks non-overlapping sentence windows by hook words, speaking pace (~2.7 wps sweet spot), audio energy dynamics, and filler penalty.",
      githubUrl: "https://github.com/SagarGupta0712/ai-shorts-clipper",
      demoUrl: "",
      codeSnippet: {
        lang: "PYTHON",
        filename: "clipper.py",
        code: `wps = len(words) / dur
pace = max(0.0, 1 - abs(wps - 2.7) / 2)   # sweet spot ~2.7 words/sec
filler = sum(w in FILLERS for w in words) / len(words) * 30

if len(seg_loud) and loud_med > 0:
    energy = min(2.0, float(seg_loud.mean()) / loud_med)
    dynamic = min(1.5, float(seg_loud.std() / (seg_loud.mean() + 1e-6)) * 3)

length_bonus = 0.5 if 25 <= dur <= 45 else 0.0
return (1.5 * hook + 2 * density + emotion + 2 * pace
        + 1.5 * energy + dynamic + length_bonus - filler)`,
        result:
          "Fully offline transcription-to-vertical-short workflow supporting Hindi & English, cached transcripts, face-centered cropping, and burned word-by-word ASS captions."
      }
    },
    {
      id: "proj-portfolio",
      title: "Interactive Portfolio Monograph (This Site)",
      shortLabel: "Portfolio Monograph",
      category: "Web Development",
      year: 2026,
      score: 82,
      metricLabel: "Live Canvas + ROC Lab",
      stack: ["HTML5", "CSS3", "JavaScript"],
      summary:
        "Scrollytelling personal portfolio with a Warm Paper / Matte Editorial Slate theme toggle, sticky morphing HTML5 canvas across 6 chapters, Recruiter Lens role filtering, Print 1-Page Brief, Ctrl+K quick search, shareable project dossier tabs, and interactive CS/ML sandboxes (A* vs Dijkstra, Polars vs Pandas, Threshold/ROC Explorer).",
      githubUrl: "https://github.com/SagarGupta0712/portfolio",
      demoUrl: "https://sagargupta0712.github.io/portfolio/",
      codeSnippet: {
        lang: "JAVASCRIPT",
        filename: "app.js",
        code: `function toggleTheme() {
  const next = isDarkTheme() ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  localStorage.setItem("cs_monograph_theme", next);
  if (thSlider) updateThresholdExplorer(thSlider.value);
}`,
        result:
          "Zero-framework vanilla HTML/CSS/JS site with instant canvas re-theming, zero-flash theme persistence, keyboard navigation, and clean light-mode print styling."
      }
    },
    {
      id: "proj-writers-portfolio",
      title: "The Sanctum — Author Portfolio (DRG)",
      shortLabel: "Writer's Portfolio",
      category: "Web Development",
      year: 2026,
      score: 78,
      metricLabel: "Web Audio + Quiz UI",
      stack: ["HTML5", "CSS3", "JavaScript"],
      summary:
        "Custom atmospheric author portfolio designed for my sister (a fiction writer — awaiting final book copy). Features themed book showcases, custom cover artwork, an interactive story-matching quiz (quiz.js), and a procedural Web Audio API pink-noise ambient sound synthesizer (audio.js).",
      githubUrl: "https://github.com/SagarGupta0712/writers-portfolio",
      demoUrl: "",
      codeSnippet: {
        lang: "JAVASCRIPT",
        filename: "audio.js",
        code: `class SanctumAudio {
  init() {
    if (this.ctx) return;
    this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.pinkNoiseBuffer = this.createPinkNoiseBuffer();
  }
  createPinkNoiseBuffer() {
    const bufferSize = 2 * this.ctx.sampleRate;
    return this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
  }
}`,
        result:
          "Zero-dependency Web Audio API ambience generator paired with a multi-question covenant quiz that scores and matches readers to books."
      }
    }
  ],

  /* --------------------------------------------------------------------------
     CERTIFICATES DATA (Verified real certificates from D:\SG\certificates)
     -------------------------------------------------------------------------- */
  certificates: [
    {
      id: "cert-powerbi",
      title: "Power BI for Beginners",
      issuer: "Simplilearn SkillUP (Microsoft)",
      category: "Data Analytics & Python",
      date: "Jan 2026",
      credentialId: "9767660",
      skills: ["Power BI"],
      verifyUrl: ""
    },
    {
      id: "cert-ms-genai",
      title: "Explore AI Basics and Generative AI",
      issuer: "Microsoft Learn",
      category: "Data Science & PyTorch",
      date: "Feb 2026",
      credentialId: "46yq2nnk",
      skills: ["Python"],
      verifyUrl: "https://learn.microsoft.com/en-us/users/sagargupta-2601/achievements/print/46yq2nnk?tab=tab-plans"
    },
    {
      id: "cert-ms-ai",
      title: "Learn More on the AI Concepts",
      issuer: "Microsoft Learn",
      category: "Data Science & PyTorch",
      date: "Feb 2026",
      credentialId: "kcremn9b",
      skills: ["Python"],
      verifyUrl: "https://learn.microsoft.com/en-us/users/sagargupta-2601/achievements/print/kcremn9b?tab=tab-plans"
    },
    {
      id: "cert-ms-cyber",
      title: "Describe the Concepts of Cybersecurity",
      issuer: "Microsoft Learn",
      category: "Core CS & C/C++",
      date: "Feb 2026",
      credentialId: "fql9kfpx",
      skills: ["C", "C++"],
      verifyUrl: "https://learn.microsoft.com/en-us/users/sagargupta-2601/achievements/print/fql9kfpx?tab=tab-plans"
    },
    {
      id: "cert-ms-sec-sol",
      title: "Introduction to Microsoft Security Solutions",
      issuer: "Microsoft Learn",
      category: "Core CS & C/C++",
      date: "Feb 2026",
      credentialId: "uabse5r3",
      skills: ["C", "C++"],
      verifyUrl: "https://learn.microsoft.com/en-us/users/sagargupta-2601/achievements/print/uabse5r3?tab=tab-plans"
    },
    {
      id: "cert-ms-sci",
      title: "Security, Compliance, and Identity Concepts",
      issuer: "Microsoft Learn",
      category: "Core CS & C/C++",
      date: "Feb 2026",
      credentialId: "37d5q4uh",
      skills: ["C", "C++"],
      verifyUrl: "https://learn.microsoft.com/en-us/users/sagargupta-2601/achievements/print/37d5q4uh?tab=tab-plans"
    },
    {
      id: "cert-gemini-ed",
      title: "Gemini Certified Educator",
      issuer: "Google for Education",
      category: "Data Science & PyTorch",
      date: "Oct 2025",
      credentialId: "Valid till Oct 2028",
      skills: ["Python"],
      verifyUrl: ""
    },
    {
      id: "cert-technova",
      title: "TechNova Hackathon 2025 (24-Hr Challenge)",
      issuer: "Tech Dev Club",
      category: "Core CS & C/C++",
      date: "Oct 2025",
      credentialId: "Team Elite",
      skills: ["Python", "FastAPI"],
      verifyUrl: ""
    },
    {
      id: "cert-hackshastra",
      title: "HackShastra — Idea Submission (Round 1)",
      issuer: "HackShastra / Unstop",
      category: "Core CS & C/C++",
      date: "2025",
      credentialId: "Team Elite",
      skills: ["Python"],
      verifyUrl: ""
    },
    {
      id: "cert-deloitte",
      title: "Data Analytics Job Simulation",
      issuer: "Deloitte (via Forage)",
      category: "Data Analytics & Python",
      date: "Jul 2025",
      credentialId: "ngtyeuc5spRmYKo5n",
      skills: ["Python", "Pandas", "Excel", "Tableau"],
      verifyUrl: ""
    },
    {
      id: "cert-lu-postman",
      title: "Postman API Fundamentals Student Expert",
      issuer: "Let's Upgrade × NSDC",
      category: "Data Analytics & Python",
      date: "Mar 2025",
      credentialId: "LUEPAFSMAR12525",
      skills: ["FastAPI", "Python"],
      verifyUrl: "https://www.letsupgrade.in/verify"
    },
    {
      id: "cert-lu-python",
      title: "Python Bootcamp",
      issuer: "Let's Upgrade × NSDC",
      category: "Data Analytics & Python",
      date: "Mar 2025",
      credentialId: "LUEPYTMAR1252207",
      skills: ["Python"],
      verifyUrl: "https://www.letsupgrade.in/verify"
    },
    {
      id: "cert-lu-git",
      title: "Git & GitHub Bootcamp",
      issuer: "Let's Upgrade × NSDC",
      category: "Core CS & C/C++",
      date: "Mar 2025",
      credentialId: "LUEGGMAR1251652",
      skills: ["Python"],
      verifyUrl: "https://www.letsupgrade.in/verify"
    },
    {
      id: "cert-lu-chatgpt",
      title: "ChatGPT Bootcamp",
      issuer: "Let's Upgrade × NSDC",
      category: "Data Science & PyTorch",
      date: "Mar 2025",
      credentialId: "LUECGPTFEB125917",
      skills: ["Python"],
      verifyUrl: "https://www.letsupgrade.in/verify"
    },
    {
      id: "cert-lu-ds-python",
      title: "Data Science with Python Bootcamp",
      issuer: "Let's Upgrade × NSDC",
      category: "Data Science & PyTorch",
      date: "Feb 2025",
      credentialId: "LUEDSFEB1251189",
      skills: ["Python", "Pandas", "NumPy"],
      verifyUrl: "https://www.letsupgrade.in/verify"
    },
    {
      id: "cert-lu-excel",
      title: "Excel Bootcamp",
      issuer: "Let's Upgrade × NSDC",
      category: "Data Analytics & Python",
      date: "Feb 2025",
      credentialId: "LUEEXLFEB1251596",
      skills: ["Excel"],
      verifyUrl: "https://www.letsupgrade.in/verify"
    },
    {
      id: "cert-lu-sql",
      title: "SQL Bootcamp",
      issuer: "Let's Upgrade × NSDC",
      category: "Data Analytics & Python",
      date: "Jan 2025",
      credentialId: "LUESQLJAN1252288",
      skills: ["SQL", "MySQL"],
      verifyUrl: "https://www.letsupgrade.in/verify"
    },
    {
      id: "cert-lu-dsa-cpp",
      title: "DSA with C++ Bootcamp",
      issuer: "Let's Upgrade × NSDC",
      category: "Core CS & C/C++",
      date: "Feb 2025",
      credentialId: "LUEDSAJAN1251588",
      skills: ["C++"],
      verifyUrl: "https://www.letsupgrade.in/verify"
    },
    {
      id: "cert-lu-cpp",
      title: "C++ Bootcamp",
      issuer: "Let's Upgrade × NSDC",
      category: "Core CS & C/C++",
      date: "Apr 2025",
      credentialId: "LUECPPMAR1251150",
      skills: ["C++"],
      verifyUrl: "https://www.letsupgrade.in/verify"
    },
    {
      id: "cert-lu-js",
      title: "JavaScript Bootcamp",
      issuer: "Let's Upgrade × NSDC",
      category: "Web Development",
      date: "Apr 2025",
      credentialId: "LUEJSMAR1251601",
      skills: ["JavaScript"],
      verifyUrl: "https://www.letsupgrade.in/verify"
    },
    {
      id: "cert-coursera-excel-1",
      title: "Getting Started with Microsoft Excel",
      issuer: "Coursera Project Network",
      category: "Data Analytics & Python",
      date: "Jul 2024",
      credentialId: "VWDV96PKF7P2",
      skills: ["Excel"],
      verifyUrl: "https://coursera.org/verify/VWDV96PKF7P2"
    },
    {
      id: "cert-coursera-excel-2",
      title: "Using Basic Formulas and Functions in Excel",
      issuer: "Coursera Project Network",
      category: "Data Analytics & Python",
      date: "Jul 2024",
      credentialId: "KM2TD7W2H8EF",
      skills: ["Excel"],
      verifyUrl: "https://coursera.org/verify/KM2TD7W2H8EF"
    }
  ]
};
