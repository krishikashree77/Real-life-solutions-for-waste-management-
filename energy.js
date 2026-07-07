/**
 * EcoResolve - Waste-to-Energy (WtE) Module
 */

const ENERGY_STEPS = {
  1: {
    title: "1. Waste Delivery & Storage",
    desc: "Garbage trucks dump municipal solid waste (MSW) into a massive, negative-pressure storage bunker. This negative air pressure ensures bad odors are trapped inside and do not escape to the community. A giant claw crane operator continuously mixes the garbage to ensure a uniform combustibility before feeding the waste hopper.",
    illustration: "🚛",
    statsTitle: "Bunker Operations Metrics",
    stats: [
      { name: "Air Flow Management", value: "Negative Pressure Hall" },
      { name: "Deodorization Scrubbers", value: "Activated Carbon Intake" },
      { name: "Tipping Capacity", value: "85 Tons / Hour" }
    ]
  },
  2: {
    title: "2. Thermal Combustion Chamber",
    desc: "Waste feeds onto a massive reciprocating grate inside a combustion furnace. The waste burns under highly controlled conditions at temperatures exceeding 1,800°F (1,000°C). This high temperature is vital to completely neutralize dioxins and pathogens. Remaining inert materials leave the furnace floor as bottom ash, which is later mined for recyclable metals and used as road sub-base.",
    illustration: "🔥",
    statsTitle: "Combustion Performance",
    stats: [
      { name: "Incinerator Core Temp", value: "1,820°F (993°C)" },
      { name: "Volume Reduction", value: "90% Saved" },
      { name: "Mass Reduction", value: "70% Offset" }
    ]
  },
  3: {
    title: "3. Steam Turbine Generator",
    desc: "Superheated steam created inside boiler tubes lining the combustion chamber is directed at high velocity onto steam turbine blades. The spinning turbine drives a generator shaft to produce high-voltage AC electricity. The electricity is then stepped up through transformers and fed directly into the local municipal power grid to support schools, residences, and industries.",
    illustration: "⚙️",
    statsTitle: "Energy Harvest Metrics",
    stats: [
      { name: "Electricity Yield", value: "650 kWh / Waste Ton" },
      { name: "Power Output Potential", value: "35 MW Continuous" },
      { name: "Fossil Fuel Equivalents", value: "Displaces Coal/Gas" }
    ]
  },
  4: {
    title: "4. Flue Gas Scrubbers & Control",
    desc: "Exhaust gases must pass through multi-stage scrubbing systems before clean steam leaves the stack. First, lime slurries neutralize acid gases (SO2 and HCl). Second, activated carbon filters trap heavy metals. Finally, massive electrostatic dust precipitators or fabric baghouses act as super-fine filters, capturing 99.9% of dust particles.",
    illustration: "💨",
    statsTitle: "Flue Scrubbing Performance",
    stats: [
      { name: "Acid Gas Offset Rate", value: "99.8% Scrubbed" },
      { name: "Heavy Metals Capture", value: "99.9% Removed" },
      { name: "Continuous Monitor Link", value: "Direct to EPA Agency" }
    ]
  }
};

function initEnergyFlowchart() {
  const nodes = document.querySelectorAll('.wte-node');
  const progressBar = document.getElementById('connector-progress-bar');
  const detailsPanel = document.getElementById('wte-detail-panel');
  
  if (nodes.length === 0 || !progressBar) return;

  nodes.forEach(node => {
    node.addEventListener('click', () => {
      const step = parseInt(node.getAttribute('data-step'));
      
      // Update Node Active States
      nodes.forEach(n => n.classList.remove('active'));
      node.classList.add('active');
      
      // Update Progress Connector Height
      // 4 steps, index mappings: Step 1 = 0%, Step 2 = 33%, Step 3 = 66%, Step 4 = 100%
      const percentage = Math.round(((step - 1) / (nodes.length - 1)) * 100);
      progressBar.style.height = `${percentage}%`;
      
      // Render details in display panel
      renderStepDetails(step);
    });
  });

  // Render first step details on startup
  renderStepDetails(1);

  /**
   * Updates display panel containing description text, SVG illustration, and stats
   */
  function renderStepDetails(stepNum) {
    const data = ENERGY_STEPS[stepNum];
    if (!data) return;

    const illustrationEl = document.getElementById('wte-media-illustration');
    const titleEl = document.getElementById('wte-detail-title');
    const descEl = document.getElementById('wte-detail-desc');
    const statsTitleEl = document.getElementById('wte-stats-title');
    const statsListEl = document.getElementById('wte-stats-list');

    // Add fade out class
    if (illustrationEl) {
      illustrationEl.style.opacity = '0';
      illustrationEl.style.transform = 'translateY(10px)';
      
      setTimeout(() => {
        illustrationEl.textContent = data.illustration;
        illustrationEl.style.opacity = '1';
        illustrationEl.style.transform = 'translateY(0)';
      }, 150);
    }

    if (titleEl) titleEl.textContent = data.title;
    if (descEl) descEl.textContent = data.desc;
    if (statsTitleEl) statsTitleEl.textContent = data.statsTitle;

    // Load stats array
    if (statsListEl) {
      statsListEl.innerHTML = '';
      data.stats.forEach(stat => {
        const row = document.createElement('div');
        row.className = 'scrubber-item';
        row.innerHTML = `<span>${stat.name}</span><span>${stat.value}</span>`;
        statsListEl.appendChild(row);
      });
    }
  }
}
