/**
 * EcoResolve - Composting Balance Simulator Module
 */

function initCompostMixer() {
  const sliderGreens = document.getElementById('slider-greens');
  const sliderBrowns = document.getElementById('slider-browns');
  
  const valGreens = document.getElementById('val-greens');
  const valBrowns = document.getElementById('val-browns');
  
  const compostFill = document.getElementById('compost-fill-level');
  const cnStatus = document.getElementById('cn-status');
  const tempVal = document.getElementById('temp-val');
  const speedVal = document.getElementById('speed-val');
  const heatWave = document.getElementById('heat-wave-fx');
  
  if (!sliderGreens || !sliderBrowns) return;

  // Set up background bubble particles
  createCompostBubbles();

  // Event Listeners for Sliders
  sliderGreens.addEventListener('input', () => {
    valGreens.textContent = `${sliderGreens.value}%`;
    calculateCompostState();
  });

  sliderBrowns.addEventListener('input', () => {
    valBrowns.textContent = `${sliderBrowns.value}%`;
    calculateCompostState();
  });

  // Run initial state calculation
  calculateCompostState();

  /**
   * Spawns random rising compost gas particles
   */
  function createCompostBubbles() {
    const container = document.getElementById('bubbles-container');
    if (!container) return;

    container.innerHTML = '';
    const bubbleCount = 8;
    for (let i = 0; i < bubbleCount; i++) {
      const bubble = document.createElement('div');
      bubble.className = 'bubble';
      
      const size = Math.random() * 8 + 4; // 4px to 12px
      const left = Math.random() * 100; // 0% to 100% horizontal
      const delay = Math.random() * 4; // 0s to 4s delay
      const duration = Math.random() * 3 + 2; // 2s to 5s float speed
      
      bubble.style.width = `${size}px`;
      bubble.style.height = `${size}px`;
      bubble.style.left = `${left}%`;
      bubble.style.animationDelay = `${delay}s`;
      bubble.style.animationDuration = `${duration}s`;
      
      container.appendChild(bubble);
    }
  }

  /**
   * Recalculates composting efficiency metrics based on green/brown inputs
   */
  function calculateCompostState() {
    const greens = parseInt(sliderGreens.value);
    const browns = parseInt(sliderBrowns.value);
    
    const totalVolume = greens + browns;
    
    // 1. Calculate Pile Height Fill percentage (min 10%, max 95%)
    let fillHeight = 0;
    if (totalVolume > 0) {
      fillHeight = Math.min(95, Math.max(12, (totalVolume / 200) * 90 + 10));
    }
    compostFill.style.height = `${fillHeight}%`;
    
    // 2. Adjust compost mixture color dynamically from green to brown
    // 30 is deep brown hue, 145 is vibrant emerald green hue
    let hue = 30; // base brown
    if (totalVolume > 0) {
      const greenRatio = greens / totalVolume;
      hue = Math.round(30 + greenRatio * 90); // blend hue from 30 (brown) to 120 (earthy green)
    }
    
    compostFill.style.background = `linear-gradient(to top, hsl(${hue}, 48%, 15%), hsl(${hue}, 38%, 22%))`;
    
    // 3. Compute Simulated Carbon-to-Nitrogen (C:N) ratio
    // Target optimal is Browns: ~70%, Greens: ~30% which yields ~30:1 ratio.
    let cnRatio = 0;
    if (totalVolume > 0) {
      cnRatio = Math.round((browns / (greens + 1)) * 12 + 1.5);
    }
    
    // 4. Update status outputs based on computed C:N ratio
    updateCompostStatusUI(cnRatio, totalVolume);
  }

  /**
   * Binds calculated data into status meters and sets heat animations
   */
  function updateCompostStatusUI(cnRatio, totalVolume) {
    const bubbles = document.querySelectorAll('.bubble');
    
    if (totalVolume === 0) {
      cnStatus.className = 'cn-ratio-badge cn-suboptimal';
      cnStatus.textContent = 'Mixer Empty (Add Ingredients)';
      tempVal.textContent = '--';
      tempVal.className = 'meter-val';
      speedVal.textContent = 'No Decomposition';
      speedVal.className = 'meter-val';
      heatWave.style.opacity = '0';
      return;
    }

    if (cnRatio >= 25 && cnRatio <= 35) {
      // OPTIMAL MIX
      cnStatus.className = 'cn-ratio-badge cn-optimal';
      cnStatus.textContent = `Carbon to Nitrogen: Optimal (${cnRatio}:1)`;
      
      tempVal.textContent = '140°F (60°C)';
      tempVal.className = 'meter-val good';
      
      speedVal.textContent = 'Fast (3-4 Weeks)';
      speedVal.className = 'meter-val good';
      
      // High heat glowing waves
      heatWave.style.opacity = '0.75';
      heatWave.style.background = 'radial-gradient(circle, hsla(38, 92%, 50%, 0.3) 0%, transparent 70%)';
      
      // Speed up gas release bubbles
      bubbles.forEach(b => {
        b.style.background = 'rgba(255, 255, 255, 0.15)';
        b.style.boxShadow = '0 0 5px rgba(255,255,255,0.2)';
      });
      
    } else if (cnRatio > 35) {
      // HIGH CARBON (TOO MANY BROWNS / DRY MATERIALS)
      cnStatus.className = 'cn-ratio-badge cn-suboptimal';
      cnStatus.textContent = `C:N Ratio: High (${cnRatio}:1) - Carbon Excess`;
      
      if (cnRatio <= 50) {
        tempVal.textContent = '110°F (43°C)';
        tempVal.className = 'meter-val warning';
        speedVal.textContent = 'Moderate (8-12 Wks)';
        speedVal.className = 'meter-val warning';
        heatWave.style.opacity = '0.25';
      } else {
        tempVal.textContent = 'Ambient (75°F / 24°C)';
        tempVal.className = 'meter-val bad';
        speedVal.textContent = 'Very Slow (6+ Months)';
        speedVal.className = 'meter-val bad';
        heatWave.style.opacity = '0.05';
      }
      
      heatWave.style.background = 'radial-gradient(circle, hsla(30, 60%, 15%, 0.3) 0%, transparent 70%)';
      
      // Mute gas bubbles
      bubbles.forEach(b => {
        b.style.background = 'rgba(255,255,255,0.05)';
        b.style.boxShadow = 'none';
      });
      
    } else {
      // HIGH NITROGEN (TOO MANY GREENS / MOIST SCRAAPS / ODOR RISK)
      cnStatus.className = 'cn-ratio-badge cn-suboptimal';
      cnStatus.style.borderColor = 'var(--color-danger)';
      cnStatus.style.color = 'var(--color-danger)';
      cnStatus.textContent = `C:N Ratio: Low (${cnRatio}:1) - Smelly / Odor Risk`;
      
      tempVal.textContent = '120°F (49°C)';
      tempVal.className = 'meter-val warning';
      
      speedVal.textContent = 'Anaerobic (Odor/Rot)';
      speedVal.className = 'meter-val bad';
      
      // Smelly/sulfur heat waves (change color to greenish yellow)
      heatWave.style.opacity = '0.45';
      heatWave.style.background = 'radial-gradient(circle, hsla(70, 78%, 56%, 0.25) 0%, transparent 70%)';
      
      // Make bubbles look slightly denser/dirtier representing anaerobic odor gas
      bubbles.forEach(b => {
        b.style.background = 'rgba(145, 211, 152, 0.25)';
        b.style.boxShadow = '0 0 6px rgba(145, 211, 152, 0.3)';
      });
    }
  }
}
