/**
 * Startup Guru - Main Application Controller
 * Manages UI transitions, event listeners, localStorage caching, and Chart.js reporting widgets.
 */

// Application State
const state = {
  apiKey: localStorage.getItem('sg_api_key') || '',
  model: localStorage.getItem('sg_api_model') || 'gemini-2.5-flash',
  history: JSON.parse(localStorage.getItem('sg_history')) || [],
  currentReport: null,
  currentSlideIndex: 0,
  chartInstance: null
};

// DOM Elements
const elements = {
  // Navigation & Sidebars
  sidebar: document.getElementById('sidebar'),
  sidebarToggle: document.getElementById('sidebar-toggle'),
  historyList: document.getElementById('history-list'),
  btnSidebarNew: document.getElementById('btn-sidebar-new'),
  btnSidebarConfig: document.getElementById('btn-sidebar-config'),
  
  // Statuses & Modals
  apiStatusBadge: document.getElementById('api-status-badge'),
  apiStatusDot: document.getElementById('api-status-dot'),
  apiStatusText: document.getElementById('api-status-text'),
  modalConfig: document.getElementById('modal-config'),
  apiKeyInput: document.getElementById('api-key-input'),
  apiModelSelect: document.getElementById('api-model-select'),
  btnSaveConfig: document.getElementById('btn-save-config'),
  btnClearKey: document.getElementById('btn-clear-key'),
  btnCloseConfigModal: document.getElementById('btn-close-config-modal'),
  
  // Views
  viewInput: document.getElementById('view-input'),
  viewLoading: document.getElementById('view-loading'),
  viewReport: document.getElementById('view-report'),
  
  // Input Form
  startupForm: document.getElementById('startup-form'),
  startupName: document.getElementById('startup-name'),
  startupConcept: document.getElementById('startup-concept'),
  startupIndustry: document.getElementById('startup-industry'),
  startupModel: document.getElementById('startup-model'),
  targetRegion: document.getElementById('target-region'),
  fundingStage: document.getElementById('funding-stage'),
  charCounter: document.getElementById('char-counter'),
  
  // Loading Steps
  loaderTitle: document.getElementById('loader-title'),
  stepMarket: document.getElementById('step-market'),
  stepSwot: document.getElementById('step-swot'),
  stepRoast: document.getElementById('step-roast'),
  stepPitch: document.getElementById('step-pitch'),

  // Report Header
  repStartupName: document.getElementById('rep-startup-name'),
  repStartupTagline: document.getElementById('rep-startup-tagline'),
  btnRepEdit: document.getElementById('btn-rep-edit'),
  btnRepPrint: document.getElementById('btn-rep-print'),
  btnRepNew: document.getElementById('btn-rep-new'),

  // Report Tabs & Navigation
  reportTabs: document.querySelectorAll('.report-tab'),
  tabContents: document.querySelectorAll('.tab-content'),

  // Dashboard Page Elements
  lblScore: document.getElementById('lbl-score'),
  scoreRing: document.getElementById('score-ring'),
  lblScoreRating: document.getElementById('lbl-score-rating'),
  lblScoreDesc: document.getElementById('lbl-score-desc'),
  lblRoastContent: document.getElementById('lbl-roast-content'),

  // Market & SWOT Elements
  lblProblemsList: document.getElementById('lbl-problems-list'),
  lblSolutionsList: document.getElementById('lbl-solutions-list'),
  lblPersonaAvatar: document.getElementById('lbl-persona-avatar'),
  lblPersonaName: document.getElementById('lbl-persona-name'),
  lblPersonaRole: document.getElementById('lbl-persona-role'),
  lblPersonaAge: document.getElementById('lbl-persona-age'),
  lblPersonaIncome: document.getElementById('lbl-persona-income'),
  lblPersonaLocation: document.getElementById('lbl-persona-location'),
  lblPersonaBehaviors: document.getElementById('lbl-persona-behaviors'),
  lblPersonaPainpoints: document.getElementById('lbl-persona-painpoints'),
  lblPersonaTriggers: document.getElementById('lbl-persona-triggers'),

  // Competitor Page
  lblSwotStrengths: document.getElementById('lbl-swot-strengths'),
  lblSwotWeaknesses: document.getElementById('lbl-swot-weaknesses'),
  lblSwotOpportunities: document.getElementById('lbl-swot-opportunities'),
  lblSwotThreats: document.getElementById('lbl-swot-threats'),
  lblCompetitorsTbody: document.getElementById('lbl-competitors-tbody'),

  // Roadmap & Revenue
  lblRevenueGrid: document.getElementById('lbl-revenue-grid'),
  lblTimelineContainer: document.getElementById('lbl-timeline-container'),

  // Pitch Deck Slide Widget
  slideIndexBadge: document.getElementById('slide-index-badge'),
  slideTitle: document.getElementById('slide-title'),
  slideContent: document.getElementById('slide-content'),
  btnCopySlide: document.getElementById('btn-copy-slide'),
  btnCopySlideText: document.getElementById('btn-copy-slide-text'),
  btnSlidePrev: document.getElementById('btn-slide-prev'),
  btnSlideNext: document.getElementById('btn-slide-next')
};

// Initialize Application
function init() {
  setupEventListeners();
  updateApiStatusUI();
  renderHistory();
  
  // Characters Count Event
  elements.startupConcept.addEventListener('input', (e) => {
    const len = e.target.value.length;
    elements.charCounter.textContent = `${len} / 800`;
  });
}

// Event Listeners setup
function setupEventListeners() {
  // Config Modal
  elements.apiStatusBadge.addEventListener('click', openConfigModal);
  elements.btnSidebarConfig.addEventListener('click', openConfigModal);
  elements.btnCloseConfigModal.addEventListener('click', closeConfigModal);
  elements.btnSaveConfig.addEventListener('click', saveConfigSettings);
  elements.btnClearKey.addEventListener('click', clearApiKey);
  
  // Modal background click to close
  elements.modalConfig.addEventListener('click', (e) => {
    if (e.target === elements.modalConfig) closeConfigModal();
  });

  // Sidebar Toggles
  elements.sidebarToggle.addEventListener('click', () => {
    elements.sidebar.classList.toggle('mobile-active');
  });

  // Click outside sidebar on mobile closes it
  document.addEventListener('click', (e) => {
    if (window.innerWidth <= 768 && 
        !elements.sidebar.contains(e.target) && 
        !elements.sidebarToggle.contains(e.target) && 
        elements.sidebar.classList.contains('mobile-active')) {
      elements.sidebar.classList.remove('mobile-active');
    }
  });

  // Submit form validation
  elements.startupForm.addEventListener('submit', handleFormSubmit);

  // New Validation Triggers
  elements.btnSidebarNew.addEventListener('click', resetToForm);
  elements.btnRepNew.addEventListener('click', resetToForm);
  elements.btnRepEdit.addEventListener('click', handleEditConcept);
  
  // PDF Export
  elements.btnRepPrint.addEventListener('click', () => {
    window.print();
  });

  // Report Tab Switching
  elements.reportTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const targetTab = tab.dataset.tab;
      
      elements.reportTabs.forEach(t => t.classList.remove('active'));
      elements.tabContents.forEach(c => c.classList.remove('active'));
      
      tab.classList.add('active');
      document.getElementById(targetTab).classList.add('active');
    });
  });

  // Pitch Deck Carousel Navigation
  elements.btnSlidePrev.addEventListener('click', () => navigateSlide(-1));
  elements.btnSlideNext.addEventListener('click', () => navigateSlide(1));
  elements.btnCopySlide.addEventListener('click', copySlideContent);
}

// API status handler
function updateApiStatusUI() {
  if (state.apiKey) {
    elements.apiStatusDot.classList.add('connected');
    elements.apiStatusText.textContent = `Gemini (${state.model})`;
  } else {
    elements.apiStatusDot.classList.remove('connected');
    elements.apiStatusText.textContent = 'Demo Mode';
  }
}

// Config actions
function openConfigModal() {
  elements.apiKeyInput.value = state.apiKey;
  elements.apiModelSelect.value = state.model;
  elements.modalConfig.classList.add('active');
}

function closeConfigModal() {
  elements.modalConfig.classList.remove('active');
}

function saveConfigSettings() {
  state.apiKey = elements.apiKeyInput.value.trim();
  state.model = elements.apiModelSelect.value;
  
  localStorage.setItem('sg_api_key', state.apiKey);
  localStorage.setItem('sg_api_model', state.model);
  
  updateApiStatusUI();
  closeConfigModal();
}

function clearApiKey() {
  state.apiKey = '';
  localStorage.removeItem('sg_api_key');
  elements.apiKeyInput.value = '';
  updateApiStatusUI();
  closeConfigModal();
}

// Render Saved History
function renderHistory() {
  elements.historyList.innerHTML = '';
  
  if (state.history.length === 0) {
    elements.historyList.innerHTML = `
      <div class="history-item-empty" style="text-align: center; color: var(--text-muted); font-size: 0.8rem; padding: 20px 0;">
        No validated ideas yet
      </div>
    `;
    return;
  }

  state.history.forEach((report, index) => {
    const item = document.createElement('div');
    item.className = `history-item ${state.currentReport && state.currentReport.id === report.id ? 'active' : ''}`;
    
    // Create inner markup
    item.innerHTML = `
      <div class="history-item-info" style="flex:1;">
        <div class="history-item-title">${escapeHTML(report.startupName)}</div>
        <div class="history-item-desc">${escapeHTML(report.tagline)}</div>
      </div>
      <button class="btn-delete-history" data-index="${index}" title="Delete Idea">
        <i data-lucide="trash" style="width: 14px; height: 14px;"></i>
      </button>
    `;

    // Click handler to load report
    item.addEventListener('click', (e) => {
      // Don't trigger if click on delete button
      if (e.target.closest('.btn-delete-history')) return;
      loadReport(report);
      if (window.innerWidth <= 768) {
        elements.sidebar.classList.remove('mobile-active');
      }
    });

    // Delete handler
    const deleteBtn = item.querySelector('.btn-delete-history');
    deleteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      deleteHistoryItem(index);
    });

    elements.historyList.appendChild(item);
  });
  
  lucide.createIcons();
}

function deleteHistoryItem(index) {
  const deletedReport = state.history[index];
  state.history.splice(index, 1);
  localStorage.setItem('sg_history', JSON.stringify(state.history));
  
  // If active report is deleted, go back to form
  if (state.currentReport && state.currentReport.id === deletedReport.id) {
    resetToForm();
  } else {
    renderHistory();
  }
}

// Reset views back to form input
function resetToForm() {
  state.currentReport = null;
  
  // Remove active sidebar state
  document.querySelectorAll('.history-item').forEach(item => item.classList.remove('active'));
  
  // Toggle views
  elements.viewReport.classList.remove('active');
  elements.viewLoading.classList.remove('active');
  elements.viewInput.classList.add('active');
  
  // Reset form name/concept only, keep default options
  elements.startupName.value = '';
  elements.startupConcept.value = '';
  elements.charCounter.textContent = '0 / 800';
  
  renderHistory();
}

function handleEditConcept() {
  if (!state.currentReport) return;
  
  // Prepopulate form with current values
  elements.startupName.value = state.currentReport.inputData.name || '';
  elements.startupConcept.value = state.currentReport.inputData.concept || '';
  elements.startupIndustry.value = state.currentReport.inputData.industry || '';
  elements.startupModel.value = state.currentReport.inputData.model || '';
  elements.targetRegion.value = state.currentReport.inputData.region || 'Global';
  elements.fundingStage.value = state.currentReport.inputData.budget || 'Bootstrapped (Under $10k)';
  
  elements.charCounter.textContent = `${elements.startupConcept.value.length} / 800`;
  
  // Go back to input screen
  elements.viewReport.classList.remove('active');
  elements.viewInput.classList.add('active');
}

// Form submissions and Loading Sequence
async function handleFormSubmit(e) {
  e.preventDefault();
  
  const ideaData = {
    name: elements.startupName.value.trim(),
    concept: elements.startupConcept.value.trim(),
    industry: elements.startupIndustry.value,
    model: elements.startupModel.value,
    region: elements.targetRegion.value.trim() || 'Global',
    budget: elements.fundingStage.value
  };

  // 1. Show Loading view
  elements.viewInput.classList.remove('active');
  elements.viewLoading.classList.add('active');
  
  // Reset loading steps classes
  resetLoadingSteps();
  
  // Animate loading checkpoints sequence
  animateLoadingSequence();

  try {
    // 2. Fetch AI feedback
    const result = await AI.validateIdea(ideaData, state.apiKey, state.model);
    
    // Add identifiers for saving
    result.id = Date.now().toString();
    result.inputData = ideaData;
    result.createdAt = new Date().toISOString();
    
    // Save report to history state
    state.history.unshift(result);
    localStorage.setItem('sg_history', JSON.stringify(state.history));
    
    // 3. Render and transition to Report Screen
    setTimeout(() => {
      loadReport(result);
    }, 1000); // Small buffer before activating layout
    
  } catch (error) {
    console.error(error);
    alert(`AI Generation Failed: ${error.message || 'Unknown network error'}.\nCheck your API Key in the settings or retry using Demo Mode (clear key).`);
    resetToForm();
  }
}

function resetLoadingSteps() {
  elements.loaderTitle.textContent = "Analyzing Concept...";
  
  elements.stepMarket.className = "loader-step active";
  elements.stepSwot.className = "loader-step pending";
  elements.stepRoast.className = "loader-step pending";
  elements.stepPitch.className = "loader-step pending";
}

function animateLoadingSequence() {
  // Step 2: SWOT
  setTimeout(() => {
    if (elements.viewLoading.classList.contains('active')) {
      elements.stepMarket.className = "loader-step completed";
      elements.stepSwot.className = "loader-step active";
    }
  }, 1200);

  // Step 3: Roast
  setTimeout(() => {
    if (elements.viewLoading.classList.contains('active')) {
      elements.stepSwot.className = "loader-step completed";
      elements.stepRoast.className = "loader-step active";
      elements.loaderTitle.textContent = "Formulating VC Critique...";
    }
  }, 2400);

  // Step 4: Pitch Deck
  setTimeout(() => {
    if (elements.viewLoading.classList.contains('active')) {
      elements.stepRoast.className = "loader-step completed";
      elements.stepPitch.className = "loader-step active";
      elements.loaderTitle.textContent = "Drafting Final Strategy...";
    }
  }, 3600);
}

// Load and Render report details
function loadReport(report) {
  state.currentReport = report;
  state.currentSlideIndex = 0;
  
  // Set report titles
  elements.repStartupName.textContent = report.startupName;
  elements.repStartupTagline.textContent = `${report.inputData.industry} • ${report.inputData.model}`;
  
  // Render sub sections
  renderDashboardPage(report);
  renderMarketPage(report);
  renderCompetitorPage(report);
  renderRoadmapPage(report);
  renderPitchDeckPage();

  // Reset tab selection to first tab (Dashboard)
  elements.reportTabs.forEach(t => t.classList.remove('active'));
  elements.tabContents.forEach(c => c.classList.remove('active'));
  elements.reportTabs[0].classList.add('active');
  elements.tabContents[0].classList.add('active');

  // Trigger view change
  elements.viewLoading.classList.remove('active');
  elements.viewInput.classList.remove('active');
  elements.viewReport.classList.add('active');
  
  // Render sidebar active states
  renderHistory();
}

// Page 1: Dashboard
function renderDashboardPage(report) {
  // Score Ring calculation
  elements.lblScore.textContent = report.viabilityScore;
  
  // Dashoffset calculation (circumference is 2 * PI * r = 2 * 3.14 * 70 = 439.6)
  const scoreOffset = 440 - (440 * report.viabilityScore) / 100;
  elements.scoreRing.style.strokeDashoffset = scoreOffset;
  
  // Viability rating
  let ratingText = 'Moderate Viability';
  let ratingDesc = report.scoreDescription;
  
  if (report.viabilityScore >= 85) {
    ratingText = 'High Viability (Excellent)';
  } else if (report.viabilityScore <= 50) {
    ratingText = 'High Risk Concept';
  }
  
  elements.lblScoreRating.textContent = ratingText;
  elements.lblScoreDesc.textContent = ratingDesc;
  elements.lblRoastContent.innerHTML = `"${escapeHTML(report.investorRoast)}"`;

  // Draw Viability Radar Chart
  drawRadarChart(report.viabilityScores);
}

// Draw chart handler
function drawRadarChart(scores) {
  if (state.chartInstance) {
    state.chartInstance.destroy();
  }
  
  const ctx = document.getElementById('viability-chart').getContext('2d');
  
  state.chartInstance = new Chart(ctx, {
    type: 'radar',
    data: {
      labels: ['Market Fit', 'Build Feasibility', 'Economics', 'Scalability', 'Entry Barriers'],
      datasets: [{
        label: 'Viability Vectors',
        data: [
          scores.marketFit,
          scores.feasibility,
          scores.economics,
          scores.scalability,
          scores.barriers
        ],
        backgroundColor: 'rgba(139, 92, 246, 0.2)',
        borderColor: '#8b5cf6',
        pointBackgroundColor: '#ec4899',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: '#8b5cf6',
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        r: {
          grid: {
            color: 'rgba(255, 255, 255, 0.08)'
          },
          angleLines: {
            color: 'rgba(255, 255, 255, 0.08)'
          },
          pointLabels: {
            color: '#a1a1aa',
            font: {
              family: 'Plus Jakarta Sans',
              size: 11,
              weight: '600'
            }
          },
          ticks: {
            display: false,
            maxTicksLimit: 5
          },
          suggestedMin: 0,
          suggestedMax: 100
        }
      },
      plugins: {
        legend: {
          display: false
        }
      }
    }
  });
}

// Page 2: Market Page
function renderMarketPage(report) {
  // Problems List
  elements.lblProblemsList.innerHTML = '';
  report.problems.forEach(prob => {
    const el = document.createElement('div');
    el.className = 'analysis-point rose';
    el.innerHTML = `
      <div class="analysis-point-bullet"></div>
      <div class="analysis-point-text">
        <strong>${escapeHTML(prob.title)}:</strong> ${escapeHTML(prob.desc)}
      </div>
    `;
    elements.lblProblemsList.appendChild(el);
  });

  // Solutions List
  elements.lblSolutionsList.innerHTML = '';
  report.solutions.forEach(sol => {
    const el = document.createElement('div');
    el.className = 'analysis-point emerald';
    el.innerHTML = `
      <div class="analysis-point-bullet"></div>
      <div class="analysis-point-text">
        <strong>${escapeHTML(sol.title)}:</strong> ${escapeHTML(sol.desc)}
      </div>
    `;
    elements.lblSolutionsList.appendChild(el);
  });

  // Target User Persona
  const persona = report.persona;
  elements.lblPersonaName.textContent = persona.name;
  elements.lblPersonaRole.textContent = persona.role;
  elements.lblPersonaAge.textContent = persona.age;
  elements.lblPersonaIncome.textContent = persona.income;
  elements.lblPersonaLocation.textContent = persona.location;
  
  // Set avatar initials
  const initials = persona.name.split(' ').map(n => n[0]).join('');
  elements.lblPersonaAvatar.textContent = initials;
  
  elements.lblPersonaBehaviors.textContent = persona.behaviors;
  elements.lblPersonaPainpoints.textContent = persona.painPoints;
  elements.lblPersonaTriggers.textContent = persona.triggers;
}

// Page 3: Competitor & SWOT Page
function renderCompetitorPage(report) {
  // SWOT matrix lists
  const swot = report.swot;
  
  const mapSwot = (list, element) => {
    element.innerHTML = '';
    list.forEach(item => {
      const li = document.createElement('li');
      li.textContent = item;
      element.appendChild(li);
    });
  };

  mapSwot(swot.strengths, elements.lblSwotStrengths);
  mapSwot(swot.weaknesses, elements.lblSwotWeaknesses);
  mapSwot(swot.opportunities, elements.lblSwotOpportunities);
  mapSwot(swot.threats, elements.lblSwotThreats);

  // Competitor Table
  elements.lblCompetitorsTbody.innerHTML = '';
  report.competitors.forEach(comp => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="comp-name">${escapeHTML(comp.name)}</td>
      <td>${escapeHTML(comp.strengths)}</td>
      <td>${escapeHTML(comp.weaknesses)}</td>
      <td><span class="advantage-badge our">${escapeHTML(comp.advantage)}</span></td>
    `;
    elements.lblCompetitorsTbody.appendChild(tr);
  });
}

// Page 4: Revenue & MVP Roadmap
function renderRoadmapPage(report) {
  // Revenue Models
  elements.lblRevenueGrid.innerHTML = '';
  report.revenueModels.forEach(rev => {
    const card = document.createElement('div');
    card.className = 'revenue-card';
    card.innerHTML = `
      <div class="revenue-card-title">${escapeHTML(rev.modelName)}</div>
      <div class="revenue-card-body">${escapeHTML(rev.details)}</div>
      <div class="revenue-card-pricing">Suggested Pricing: ${escapeHTML(rev.pricing)}</div>
    `;
    elements.lblRevenueGrid.appendChild(card);
  });

  // MVP Timeline Roadmap
  elements.lblTimelineContainer.innerHTML = '';
  report.mvpRoadmap.forEach((phase, phaseIdx) => {
    const block = document.createElement('div');
    block.className = 'timeline-phase';
    
    // Checklist content
    let tasksMarkup = '';
    phase.tasks.forEach((task, taskIdx) => {
      const taskId = `task-check-${phaseIdx}-${taskIdx}`;
      tasksMarkup += `
        <li class="timeline-task-item">
          <input type="checkbox" class="timeline-task-checkbox" id="${taskId}">
          <span style="font-size: 0.85rem">${escapeHTML(task)}</span>
        </li>
      `;
    });

    block.innerHTML = `
      <div class="timeline-node"></div>
      <h4 class="timeline-phase-title">${escapeHTML(phase.phase)}</h4>
      <p class="timeline-phase-desc">${escapeHTML(phase.description)}</p>
      <ul class="timeline-tasks">
        ${tasksMarkup}
      </ul>
    `;
    elements.lblTimelineContainer.appendChild(block);
  });
}

// Page 5: Pitch Deck Content
function renderPitchDeckPage() {
  const report = state.currentReport;
  const slide = report.pitchDeck[state.currentSlideIndex];
  
  elements.slideIndexBadge.textContent = `Slide ${state.currentSlideIndex + 1} / ${report.pitchDeck.length}`;
  elements.slideTitle.textContent = slide.slideTitle;
  elements.slideContent.textContent = slide.slideBullets;

  // Set disabled status on buttons
  elements.btnSlidePrev.disabled = state.currentSlideIndex === 0;
  elements.btnSlideNext.disabled = state.currentSlideIndex === report.pitchDeck.length - 1;
}

function navigateSlide(direction) {
  const newIndex = state.currentSlideIndex + direction;
  const slides = state.currentReport.pitchDeck;
  
  if (newIndex >= 0 && newIndex < slides.length) {
    state.currentSlideIndex = newIndex;
    renderPitchDeckPage();
  }
}

async function copySlideContent() {
  const report = state.currentReport;
  const slide = report.pitchDeck[state.currentSlideIndex];
  
  const formattedText = `${slide.slideTitle}\n${slide.slideBullets}`;
  
  try {
    await navigator.clipboard.writeText(formattedText);
    
    // Copy visual feedback
    elements.btnCopySlideText.textContent = "Copied Outline!";
    elements.btnCopySlide.style.color = "var(--success)";
    
    setTimeout(() => {
      elements.btnCopySlideText.textContent = "Copy Slide Outline";
      elements.btnCopySlide.style.color = "";
    }, 2000);
  } catch (err) {
    console.error("Failed to copy text:", err);
  }
}

// Helpers
function escapeHTML(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Startup Initialization
window.addEventListener('DOMContentLoaded', init);
