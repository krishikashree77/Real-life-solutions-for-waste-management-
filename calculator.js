/**
 * EcoResolve - Recycling Impact Calculator Module
 */

function initRecyclingCalculator() {
  // Select Inputs
  const plasticSlider = document.getElementById('calc-slider-plastic');
  const cansSlider = document.getElementById('calc-slider-cans');
  const glassSlider = document.getElementById('calc-slider-glass');
  const paperSlider = document.getElementById('calc-slider-paper');

  // Value Badges
  const plasticVal = document.getElementById('calc-val-plastic');
  const cansVal = document.getElementById('calc-val-cans');
  const glassVal = document.getElementById('calc-val-glass');
  const paperVal = document.getElementById('calc-val-paper');

  // Outputs
  const saveCo2 = document.getElementById('save-co2');
  const saveEnergy = document.getElementById('save-energy');
  const saveWater = document.getElementById('save-water');
  const saveLandfill = document.getElementById('save-landfill');
  const comparisonText = document.getElementById('comparison-explanation');

  if (!plasticSlider || !cansSlider) return;

  // Bind Input Event Listeners
  const sliders = [
    { el: plasticSlider, valDisp: plasticVal, unit: 'items' },
    { el: cansSlider, valDisp: cansVal, unit: 'items' },
    { el: glassSlider, valDisp: glassVal, unit: 'items' },
    { el: paperSlider, valDisp: paperVal, unit: 'sheets' }
  ];

  sliders.forEach(slider => {
    slider.el.addEventListener('input', () => {
      slider.valDisp.textContent = `${slider.el.value} ${slider.unit}`;
      calculateSavings();
    });
  });

  // Run initial calculation
  calculateSavings();

  /**
   * Main calculations based on weekly values, extrapolated to 1 year (x52)
   */
  function calculateSavings() {
    const plastic = parseInt(plasticSlider.value);
    const cans = parseInt(cansSlider.value);
    const glass = parseInt(glassSlider.value);
    const paper = parseInt(paperSlider.value);

    // COEFFICIENTS (Annual savings offset per weekly item)
    // Formula: Weekly count * 52 * unit savings
    
    // CO2 Saved (kg): Plastic 0.05, Can 0.09, Glass 0.12, Paper 0.015
    const annualCO2 = (plastic * 0.05 + cans * 0.09 + glass * 0.12 + paper * 0.015) * 52;

    // Energy Saved (kWh): Plastic 0.1, Can 0.2, Glass 0.15, Paper 0.03
    const annualEnergy = (plastic * 0.1 + cans * 0.2 + glass * 0.15 + paper * 0.03) * 52;

    // Water Saved (gallons): Plastic 0.2, Can 0.1, Glass 0.3, Paper 0.22
    const annualWater = (plastic * 0.2 + cans * 0.1 + glass * 0.3 + paper * 0.22) * 52;

    // Landfill Volume Saved (cubic feet): Plastic 0.005, Can 0.003, Glass 0.008, Paper 0.002
    const annualLandfill = (plastic * 0.005 + cans * 0.003 + glass * 0.008 + paper * 0.002) * 52;

    // Animate the values counting up/down in the UI
    animateCounter(saveCo2, annualCO2, 1);
    animateCounter(saveEnergy, annualEnergy, 1);
    animateCounter(saveWater, annualWater, 0);
    animateCounter(saveLandfill, annualLandfill, 2);

    // Update equivalent comparison statement
    // 1 mature tree absorbs ~22 kg of CO2 annually
    const equivalentTrees = Math.max(0, Math.round(annualCO2 / 22));
    
    // 1 computer workstation operates on ~100W (0.1 kWh) per hour
    const equivalentPC = Math.max(0, Math.round(annualEnergy / 0.1));

    if (comparisonText) {
      comparisonText.innerHTML = `Your annual recycling efforts offset emissions equivalent to planting approximately <strong>${equivalentTrees} trees</strong> and saving enough power to run a computer workstation for <strong>${formatNumber(equivalentPC)} hours</strong>.`;
    }
  }

  /**
   * Helper to animate numbers dynamically to their target values
   */
  function animateCounter(element, target, decimals = 1) {
    const duration = 250; // ms
    const startTime = performance.now();
    const startValue = parseFloat(element.textContent.replace(/,/g, '')) || 0;
    
    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing curve (easeOutQuad)
      const ease = progress * (2 - progress);
      const currentValue = startValue + (target - startValue) * ease;
      
      element.textContent = formatNumber(currentValue.toFixed(decimals));
      
      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        element.textContent = formatNumber(target.toFixed(decimals));
      }
    }
    
    requestAnimationFrame(update);
  }

  /**
   * Helper to format numbers with commas (e.g. 1000 -> 1,000)
   */
  function formatNumber(numStr) {
    const parts = numStr.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return parts.join('.');
  }
}
