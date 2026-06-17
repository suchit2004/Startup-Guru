/**
 * Startup Guru - AI Integration and Mock Report Engine
 * Handles communications with the official Google Gemini API and fallback simulation logic.
 */

const AI = {
  /**
   * Main validation function
   * @param {Object} ideaData - Startup details
   * @param {string} apiKey - Optional Gemini API Key
   * @param {string} model - Gemini model name
   * @returns {Promise<Object>} Parsing-friendly JSON validation report
   */
  async validateIdea(ideaData, apiKey, model = 'gemini-2.5-flash') {
    if (!apiKey) {
      // Fallback to high-quality mockup engine
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve(this.generateMockReport(ideaData));
        }, 3000); // 3-second simulation delay for realistic loading steps
      });
    }

    return this.generateRealReport(ideaData, apiKey, model);
  },

  /**
   * Actual API call to Gemini
   */
  async generateRealReport(ideaData, apiKey, model) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
    
    const prompt = `
      You are an expert venture capitalist, startup accelerator director, and brutal startup mentor.
      Validate this startup idea and generate a structured JSON report.
      
      Here are the startup details:
      - Startup Name: ${ideaData.name || 'Auto-generated suitable name'}
      - Concept Description: ${ideaData.concept}
      - Target Industry: ${ideaData.industry}
      - Business Model: ${ideaData.model}
      - Target Region: ${ideaData.region}
      - Launch Budget: ${ideaData.budget}

      You must return a JSON object that adheres EXACTLY to the following schema. Keep descriptions concise, professional, and actionable.

      JSON Schema:
      {
        "startupName": "String (use the provided name or generate a highly creative, modern tech startup name if empty)",
        "tagline": "String (a catchy, professional 1-sentence tagline)",
        "viabilityScore": Number (an overall score between 10 and 100 based on feasibility and market potential)",
        "viabilityScores": {
          "marketFit": Number (10-100),
          "feasibility": Number (10-100),
          "economics": Number (10-100),
          "scalability": Number (10-100),
          "barriers": Number (10-100)
        },
        "scoreDescription": "String (1-2 sentences summarizing the feasibility rating rationale)",
        "investorRoast": "String (A witty, humorous, but brutally honest critique of the idea from an cynical, experienced VC's perspective)",
        "problems": [
          {
            "title": "String (Short title of key problem)",
            "desc": "String (1-sentence elaboration of why this is a real pain point)"
          }
        ], // Provide exactly 3 problems
        "solutions": [
          {
            "title": "String (Short title of key feature/solution)",
            "desc": "String (1-sentence elaboration of why this solves the problem effectively)"
          }
        ], // Provide exactly 3 solutions
        "persona": {
          "name": "String (Realistic user name)",
          "role": "String (Job title or demographic label, e.g., 'Freelance Designer')",
          "age": "String (Age range, e.g., '22 - 35')",
          "income": "String (Income range, e.g., '$50,000 - $80,000')",
          "location": "String (Location profile, e.g., 'Suburban/Remote')",
          "behaviors": "String (1-2 sentences on typical habits or behaviors relevant to this business)",
          "painPoints": "String (1-2 sentences on their biggest daily frustrations)",
          "triggers": "String (1-sentence explaining what triggers them to seek this solution)"
        },
        "swot": {
          "strengths": ["String (Strength 1)", "String (Strength 2)", "String (Strength 3)"],
          "weaknesses": ["String (Weakness 1)", "String (Weakness 2)", "String (Weakness 3)"],
          "opportunities": ["String (Opportunity 1)", "String (Opportunity 2)", "String (Opportunity 3)"],
          "threats": ["String (Threat 1)", "String (Threat 2)", "String (Threat 3)"]
        },
        "competitors": [
          {
            "name": "String (Real competitor or general category competitor name)",
            "strengths": "String (Short summary of what they do well)",
            "weaknesses": "String (Short summary of their gaps)",
            "advantage": "String (Short summary of how your startup defeats them)"
          }
        ], // Provide exactly 3 competitors
        "revenueModels": [
          {
            "modelName": "String (e.g. Pro Subscription, Corporate License, Premium Add-on)",
            "details": "String (How it works)",
            "pricing": "String (Proposed pricing rate/strategy)"
          }
        ], // Provide exactly 2 revenue models
        "mvpRoadmap": [
          {
            "phase": "Phase 1: Build & Launch MVP",
            "description": "String (What to build for release)",
            "tasks": ["String (Task 1)", "String (Task 2)", "String (Task 3)"]
          },
          {
            "phase": "Phase 2: Customer Validation",
            "description": "String (How to measure traction and optimize)",
            "tasks": ["String (Task 1)", "String (Task 2)", "String (Task 3)"]
          },
          {
            "phase": "Phase 3: Scale & Automate",
            "description": "String (Next steps for growth)",
            "tasks": ["String (Task 1)", "String (Task 2)", "String (Task 3)"]
          }
        ],
        "pitchDeck": [
          {
            "slideTitle": "Slide Title (e.g., '1. The Vision')",
            "slideBullets": "String (3-4 bullet points of pitch content, separated by newlines)"
          }
        ] // Provide exactly 10 slides covering: 1. Title, 2. The Problem, 3. The Solution, 4. Target Market, 5. Product/Tech, 6. Competitors, 7. Business Model, 8. Go-To-Market, 9. Financials/Timeline, 10. The Ask/Team.
      }

      CRITICAL: Return ONLY the JSON object. Do not include markdown codeblocks (like \`\`\`json ... \`\`\`) or any conversational text.
    `;

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: prompt
            }]
          }],
          generationConfig: {
            responseMimeType: 'application/json'
          }
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error?.message || 'Gemini API Error');
      }

      const resJson = await response.json();
      const textResponse = resJson.candidates[0].content.parts[0].text;
      
      // Parse safety fallback
      return JSON.parse(textResponse.trim());
    } catch (e) {
      console.error("Gemini Generation Error:", e);
      throw e;
    }
  },

  /**
   * Custom High-Fidelity Mock Report Generator
   */
  generateMockReport(ideaData) {
    const name = ideaData.name || this.suggestStartupName(ideaData);
    const concept = ideaData.concept;
    const industry = ideaData.industry;
    const model = ideaData.model;
    const budget = ideaData.budget;
    const region = ideaData.region;

    // Base viability variables
    let marketFit = 65 + Math.floor(Math.random() * 25);
    let feasibility = 60 + Math.floor(Math.random() * 30);
    let economics = 50 + Math.floor(Math.random() * 35);
    let scalability = 55 + Math.floor(Math.random() * 35);
    let barriers = 40 + Math.floor(Math.random() * 45);

    // Dynamic adjustments based on inputs
    if (budget.includes('Bootstrapped')) {
      feasibility += 10;
      economics -= 10; // Cash constraints
    } else if (budget.includes('Seed')) {
      feasibility -= 10; // High complexity
      economics += 15;
    }

    if (industry.includes('AI') || industry.includes('Deep Tech')) {
      scalability += 15;
      feasibility -= 15; // Harder to build
      barriers += 20; // High tech barrier
    }

    const overallScore = Math.round((marketFit + feasibility + economics + scalability + barriers) / 5);

    // Build the mock output object
    return {
      startupName: name,
      tagline: this.generateMockTagline(name, industry, model),
      viabilityScore: overallScore,
      viabilityScores: {
        marketFit: Math.min(100, marketFit),
        feasibility: Math.min(100, feasibility),
        economics: Math.min(100, economics),
        scalability: Math.min(100, scalability),
        barriers: Math.min(100, barriers)
      },
      scoreDescription: `With a score of ${overallScore}%, this idea demonstrates ${overallScore > 75 ? 'very strong' : 'moderate'} potential. It leverages a standard ${model} model in the ${industry} space, offering scalability but requiring solid operational focus on user acquisition.`,
      investorRoast: this.generateMockRoast(name, concept, industry, model, budget),
      problems: this.generateMockProblems(concept, industry),
      solutions: this.generateMockSolutions(concept, model),
      persona: this.generateMockPersona(industry, model, region),
      swot: this.generateMockSWOT(industry, model, budget),
      competitors: this.generateMockCompetitors(industry),
      revenueModels: this.generateMockRevenue(model),
      mvpRoadmap: this.generateMockRoadmap(model, budget),
      pitchDeck: this.generateMockPitchDeck(name, concept, industry, model, budget, overallScore)
    };
  },

  // Helper: Name generator
  suggestStartupName(ideaData) {
    const prefixes = ['Velo', 'Aura', 'Apex', 'Nova', 'Swift', 'Sync', 'Zenith', 'Optima', 'Kinetix', 'Nexis'];
    const suffixes = ['ly', 'ify', 'hub', 'flow', 'grid', 'pulse', 'base', 'loop', 'labs', 'sphere'];
    
    const p = prefixes[Math.floor(Math.random() * prefixes.length)];
    const s = suffixes[Math.floor(Math.random() * suffixes.length)];
    return `${p}${s}`;
  },

  // Helper: Tagline generator
  generateMockTagline(name, industry, model) {
    const verbs = ['Revolutionizing', 'Streamlining', 'Automating', 'Empowering', 'Simplifying'];
    const targets = ['workflows', 'operations', 'customer discovery', 'asset allocation', 'daily tasks'];
    const enders = ['with advanced tech', 'for the modern enterprise', 'using smart integrations', 'effortlessly'];

    const v = verbs[Math.floor(Math.random() * verbs.length)];
    const t = targets[Math.floor(Math.random() * targets.length)];
    const e = enders[Math.floor(Math.random() * enders.length)];

    return `${v} ${t} in ${industry} ${e}.`;
  },

  // Helper: Roast generator
  generateMockRoast(name, concept, industry, model, budget) {
    const roasts = [
      `Honestly, ${name} sounds like a project someone builds over a weekend because they are bored, rather than a real business. Building a ${model} in ${industry} is incredibly crowded. You're going to spend your entire ${budget} launch budget just trying to rank on Google.`,
      `Ah, another '${model}' for '${industry}'. How original. I'm sure competitors with billions in funding are shaking in their boots. Unless you have a secret distribution hack, ${name} is going to be a graveyard of empty sign-up pages and unpaid cloud service invoices.`,
      `Let me get this straight: you're trying to solve this problem for a demographic that notoriously hates paying for software, utilizing a model that requires heavy usage. At your budget of ${budget}, you'll run out of runway before you even finish setting up your database. Good luck raising seed capital on this.`,
      `This is a textbook example of a solution looking for a problem. Yes, the concept looks cool on a slide deck, but when was the last time a customer actually screamed 'I need a ${model} for this!'? You are basically competing with spreadsheets and post-it notes, and spreadsheets always win.`
    ];
    return roasts[Math.floor(Math.random() * roasts.length)];
  },

  // Helper: Problem generator
  generateMockProblems(concept, industry) {
    return [
      {
        title: "High Operational Inefficiencies",
        desc: "Current alternatives are highly manual, leading to significant time loss and human errors."
      },
      {
        title: "Fragmented Tool Ecosystem",
        desc: "Target users must stitch together multiple unrelated applications, increasing friction and costs."
      },
      {
        title: "Lack of Real-time Actionable Insights",
        desc: "Decision makers rely on historical, outdated reports rather than predictive indicators."
      }
    ];
  },

  // Helper: Solution generator
  generateMockSolutions(concept, model) {
    return [
      {
        title: "Unified Cloud Platform",
        desc: "Consolidates disjointed work flows into a single intuitive, collaborative space."
      },
      {
        title: "Automated Data Processing",
        desc: "Eliminates repetitive data entries and automates scheduling or tracking instantly."
      },
      {
        title: "Predictive Analytics Dashboard",
        desc: "Applies smart algorithms to project growth parameters and alert teams of roadblocks."
      }
    ];
  },

  // Helper: Persona generator
  generateMockPersona(industry, model, region) {
    const roles = {
      'SaaS & Software': { name: 'Alex Chen', role: 'DevOps Lead', age: '28-36', income: '$110,000 - $140,000', behaviors: 'Spends 6+ hours daily in CLI and Slack. Subscribes to 4 technical newsletters.' },
      'Fintech & Finance': { name: 'Sarah Miller', role: 'Retail Trader & Investor', age: '32-45', income: '$90,000 - $130,000', behaviors: 'Checks portfolio 10 times a day. Reads financial forums, values speed and low latency.' },
      'E-commerce & Retail': { name: 'Marcus Brody', role: 'Independent Store Owner', age: '35-50', income: '$75,000 - $110,000', behaviors: 'Manages physical inventory + Shopify store. Struggles with logistics and ad budgeting.' },
      'AI & Deep Tech': { name: 'Dr. Evelyn Foster', role: 'Research Director', age: '40-55', income: '$150,000 - $220,000', behaviors: 'Publishes articles, reviews algorithmic architectures, demands strict data privacy and API stability.' }
    };

    const selected = roles[industry] || {
      name: 'Taylor Jordan',
      role: 'Operations Director',
      age: '30-45',
      income: '$85,000 - $120,000',
      behaviors: 'Constantly optimizes office workflows. Skeptical of new apps but loves them once they prove ROI.'
    };

    return {
      name: selected.name,
      role: selected.role,
      age: selected.age,
      income: selected.income,
      location: region === 'Global' ? 'Metropolitan Hubs' : region,
      behaviors: selected.behaviors,
      painPoints: "Spends up to 15 hours weekly on manual administrative reporting. Gets frustrated with software that requires extensive onboarding.",
      triggers: "A critical reporting bottleneck that delays team decision-making, or a billing discrepancy."
    };
  },

  // Helper: SWOT generator
  generateMockSWOT(industry, model, budget) {
    const isBootstrapped = budget.includes('Bootstrapped');
    return {
      strengths: [
        "High agility and speed-to-market compared to legacy incumbents.",
        "Niche product focus addressing a specific, underserved pain point.",
        isBootstrapped ? "Low burning rate allowing extended validation time." : "Sufficient initial resources to build robust technical architecture."
      ],
      weaknesses: [
        "No existing brand recognition or initial trust in a sensitive industry.",
        "Limited direct distribution channels; highly dependent on search or social ads.",
        isBootstrapped ? "Severe capital constraints preventing aggressive customer acquisition." : "Complex product scope may delay the initial MVP launch."
      ],
      opportunities: [
        `Accelerating digitization trends in the ${industry} sector.`,
        "Integration possibilities with widely-adopted workspace utilities.",
        "Expanding into adjacent market segments once the initial product is proven."
      ],
      threats: [
        "Rapid copying of features by established, well-funded competitors.",
        "Rising cost of digital advertising driving up customer acquisition cost (CAC).",
        "Potential changes in industry regulations or data storage requirements."
      ]
    };
  },

  // Helper: Competitors generator
  generateMockCompetitors(industry) {
    return [
      {
        name: "Incumbent Legacy Ltd",
        strengths: "Huge market share, enterprise relationships, long feature history.",
        weaknesses: "Clunky UI/UX, slow implementation cycles, expensive multi-year contracts.",
        advantage: "Our lightweight setup, instant onboarding, and modern dashboard UX."
      },
      {
        name: "Venture-Backed Challenger",
        strengths: "Aggressive marketing budgets, wide feature checklist.",
        weaknesses: "High pressure to expand features, leading to product bloat and loss of core focus.",
        advantage: "Our laser-focused solution that does one job perfectly at half the cost."
      },
      {
        name: "Manual Workarounds (Excel/Notion)",
        strengths: "Free, infinite flexibility, already adopted by the user.",
        weaknesses: "No automation, high human error rates, zero scalability or collaboration tools.",
        advantage: "We automate data scraping and syncing, saving 10+ hours of manual work weekly."
      }
    ];
  },

  // Helper: Revenue generator
  generateMockRevenue(model) {
    if (model.includes('Subscription') || model.includes('SaaS')) {
      return [
        {
          modelName: "Professional Tier (SaaS)",
          details: "Charged per user/month. Includes core dashboard, automation hooks, and email support.",
          pricing: "$29 - $49 / month"
        },
        {
          modelName: "Enterprise Tier (SaaS)",
          details: "Includes custom integrations, dedicated account rep, SSO, and SLA guarantees.",
          pricing: "$199+ / month (billed annually)"
        }
      ];
    } else if (model.includes('Marketplace')) {
      return [
        {
          modelName: "Transaction Take Rate",
          details: "Percentage fee charged on the gross volume of transactions facilitated by the platform.",
          pricing: "3% to 5% per transaction"
        },
        {
          modelName: "Sellers Premium Listing",
          details: "Allows service providers or sellers to feature their offerings at the top of searches.",
          pricing: "$15 / week"
        }
      ];
    } else {
      return [
        {
          modelName: "Pay-As-You-Go / Usage Meter",
          details: "Fees charged based on volume of API calls, reports generated, or processing credits.",
          pricing: "$0.05 per standard credit"
        },
        {
          modelName: "Monthly Base Subscription",
          details: "Grants access to platform and standard monthly credit allowance.",
          pricing: "$19 / month"
        }
      ];
    }
  },

  // Helper: Roadmap generator
  generateMockRoadmap(model, budget) {
    return [
      {
        phase: "Phase 1: Build & Launch MVP",
        description: "Focus on solving the core pain point with a minimal, functional release.",
        tasks: [
          "Design wireframes and clickable prototype for initial user feedback.",
          "Build core database schema and primary dashboard function.",
          "Deploy static landing page with an email waitlist to gauge initial interest."
        ]
      },
      {
        phase: "Phase 2: Customer Validation",
        description: "Onboard the first 50 users and track usage patterns, bugs, and value delivery.",
        tasks: [
          "Perform 1-on-1 feedback interviews with active users weekly.",
          "Integrate basic product usage metrics (e.g. Mixpanel, Hotjar).",
          "Implement requested integrations (Slack, Google Drive, etc.) to increase retention."
        ]
      },
      {
        phase: "Phase 3: Scale & Monetize",
        description: "Turn on pricing gates, scale distribution channels, and automate operations.",
        tasks: [
          "Integrate Stripe billing and officially launch paid tiers.",
          "Initiate target SEO campaigns and partnerships with micro-influencers.",
          "Optimize loading speeds and introduce automated self-service onboarding."
        ]
      }
    ];
  },

  // Helper: Pitch deck generator
  generateMockPitchDeck(name, concept, industry, model, budget, score) {
    return [
      {
        slideTitle: "1. The Vision",
        slideBullets: `• Startup Name: ${name}
• Tagline: The modern solution for ${industry} challenges.
• Mission: Empowering teams to automate operations and skip repetitive manual reporting.
• The Goal: Become the default hub for ${industry} ${model.split('/')[0]} tools.`
      },
      {
        slideTitle: "2. The Problem",
        slideBullets: `• Users waste up to 15 hours weekly on manual sheets and disjointed tools.
• Critical data is siloed across departments, leading to slow business decisions.
• Legacy enterprise applications are too bloated, hard to deploy, and cost-prohibitive.`
      },
      {
        slideTitle: "3. The Solution",
        slideBullets: `• ${name}: A lightweight, unified dashboard that integrates files in seconds.
• Key Feature: Automated script triggers that process operations instantly.
• Immediate Value: Reduce weekly admin hours by 80% with no training required.`
      },
      {
        slideTitle: "4. Target Market",
        slideBullets: `• Initial Beachhead: Operations leads and project managers in Mid-market firms.
• Serviceable Addressable Market (SAM): Over 150,000 companies globally.
• Market Expansion: Expanding from vertical tooling to support full enterprise divisions.`
      },
      {
        slideTitle: "5. Product / Technology",
        slideBullets: `• Modern cloud architecture using secure database protocols.
• Direct integrations out-of-the-box (Google Workspace, Slack, Jira).
• Proprietary data parser that cleans spreadsheet rows instantly.`
      },
      {
        slideTitle: "6. Competitor Analysis",
        slideBullets: `• Legacy Solutions: Clunky, high setup time, high license costs.
• Spreadsheet templates: Free but error-prone, zero automation, poor collaboration.
• Our Advantage: Seamless, automated, tailored precisely to the ${model.split('/')[0]} workflow.`
      },
      {
        slideTitle: "7. Business Model",
        slideBullets: `• Primary Source: Monthly recurring SaaS subscription.
• Starter Tier: $29/mo per seat (up to 5 users, standard integrations).
• Enterprise Tier: $199/mo per seat (unlimited, custom SSO, dedicated support).`
      },
      {
        slideTitle: "8. Go-To-Market Strategy",
        slideBullets: `• Search & SEO: Rank for key industry search phrases regarding operations bottlenecks.
• Product-Led Growth (PLG): Free 14-day trial with easy invite links for colleagues.
• Direct Outbound: Targeted email sequences to Operations Directors in tech hubs.`
      },
      {
        slideTitle: "9. Milestones & Timeline",
        slideBullets: `• Month 1-3: Finalize MVP design and complete closed beta with 30 companies.
• Month 4-6: Launch public v1.0 and hit $5,000 monthly recurring revenue.
• Month 7-12: Hire core developer, introduce advanced workflows, expand outbound sales.`
      },
      {
        slideTitle: "10. The Ask & Team",
        slideBullets: `• The Team: Passionate builders with domain expertise in SaaS and operations.
• Funding Goal: Bootstrapping initially (${budget}), aiming for pre-seed capital in 6 months.
• Looking for: Advisor introductions, feedback partners, and early enterprise beta users.`
      }
    ];
  }
};
