/**
 * EcoResolve - Waste Segregation Game Module
 */

// Waste Items Repository
const WASTE_ITEMS = [
  { name: "Apple Core", category: "organic", icon: "🍎", tip: "Organic waste decomposes into rich soil fertilizer!" },
  { name: "Plastic Water Bottle", category: "recyclable", icon: "🧴", tip: "Recycling plastic saves oil feedstock and carbon emissions." },
  { name: "Aluminum Can", category: "recyclable", icon: "🥤", tip: "Aluminum can be recycled endlessly with 95% energy savings!" },
  { name: "Greasy Pizza Box", category: "waste", icon: "🍕", tip: "Grease ruins clean paper fibers, so soiled cardboard belongs in trash." },
  { name: "Eggshells", category: "organic", icon: "🥚", tip: "Eggshells add essential calcium and structure to composting piles." },
  { name: "Cardboard Box", category: "recyclable", icon: "📦", tip: "Recycling cardboard saves mature forest trees and water." },
  { name: "Coffee Grounds", category: "organic", icon: "☕", tip: "Coffee grounds are high in nitrogen, acting as natural soil boosters." },
  { name: "Plastic Candy Wrapper", category: "waste", icon: "🍬", tip: "Mixed laminates and wrappers are currently non-recyclable." },
  { name: "Broken Ceramic Mug", category: "waste", icon: "☕", tip: "Ceramics melt at higher points than bottle glass, ruining recyclable batches." },
  { name: "Banana Peel", category: "organic", icon: "🍌", tip: "Banana peels rot quickly, feeding beneficial soil microbes." },
  { name: "Metal Soup Can", category: "recyclable", icon: "🥫", tip: "Steel cans are highly recyclable. Give them a quick rinse first." },
  { name: "Sanitary Wipes", category: "waste", icon: "🧻", tip: "Sanitary products and wet wipes clog sewers and must go to trash." },
  { name: "Old Newspaper", category: "recyclable", icon: "📰", tip: "Newsprint is easily turned back into fresh paper rolls." }
];

let gameDeck = [];
let currentItemIndex = 0;
let gameScore = 0;
let gameStreak = 0;
let selectedCard = null;

function initSegregationSimulator() {
  const cardElement = document.getElementById('current-item-card');
  const bins = document.querySelectorAll('.bin');
  const resetBtn = document.getElementById('btn-reset-game');
  
  if (!cardElement) return;

  // Initialize Game State
  resetGame();

  // DRAG AND DROP HANDLERS (DESKTOP)
  cardElement.addEventListener('dragstart', (e) => {
    cardElement.classList.add('dragging');
    e.dataTransfer.setData('text/plain', cardElement.id);
  });

  cardElement.addEventListener('dragend', () => {
    cardElement.classList.remove('dragging');
  });

  bins.forEach(bin => {
    bin.addEventListener('dragenter', (e) => {
      e.preventDefault();
      bin.classList.add('drag-over');
    });

    bin.addEventListener('dragover', (e) => {
      e.preventDefault();
    });

    bin.addEventListener('dragleave', () => {
      bin.classList.remove('drag-over');
    });

    bin.addEventListener('drop', (e) => {
      e.preventDefault();
      bin.classList.remove('drag-over');
      
      const category = bin.getAttribute('data-bin');
      processSort(category);
    });

    // CLICK FALLBACK FOR MOBILE & TAP DEVICES
    bin.addEventListener('click', () => {
      // If a card is selected (clicked first), we drop/sort it into this bin
      if (cardElement.classList.contains('selected-mobile-card')) {
        const category = bin.getAttribute('data-bin');
        processSort(category);
        cardElement.classList.remove('selected-mobile-card');
      }
    });
  });

  // TAPPING CARD FOR MOBILE SELECT STATE
  cardElement.addEventListener('click', (e) => {
    e.stopPropagation();
    cardElement.classList.toggle('selected-mobile-card');
    
    // Add brief visual feedback
    if (cardElement.classList.contains('selected-mobile-card')) {
      cardElement.style.border = '2px solid var(--color-accent)';
      cardElement.style.boxShadow = '0 0 15px rgba(0, 180, 216, 0.4)';
    } else {
      cardElement.style.border = '';
      cardElement.style.boxShadow = '';
    }
  });

  // Reset Game Trigger
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      resetGame();
    });
  }
}

/**
 * Handles evaluation of the item sorted
 */
function processSort(binCategory) {
  const item = gameDeck[currentItemIndex];
  const feedbackBox = document.getElementById('game-feedback');
  const feedbackIcon = document.getElementById('feedback-icon');
  const feedbackText = document.getElementById('feedback-text');
  const cardElement = document.getElementById('current-item-card');

  feedbackBox.classList.remove('hidden');

  if (item.category === binCategory) {
    // Correct Sort
    gameScore += 10;
    gameStreak += 1;
    
    // Update displays
    updateCounters();
    
    // Setup Feedback
    feedbackBox.className = 'feedback-box';
    feedbackIcon.textContent = '🎉';
    feedbackText.innerHTML = `<strong>Correct!</strong> ${item.name} belongs to the ${binCategory} bin.<br><span style="font-size:0.8rem; color:var(--text-secondary);">${item.tip}</span>`;
    
    // Append sorted item to respective list in the DOM
    addSortedItemToList(item, binCategory);
    
    // Animate card success pop and move to next
    cardElement.style.animation = 'pop-in 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
    setTimeout(() => {
      cardElement.style.animation = '';
    }, 250);
    
    nextItem();
  } else {
    // Incorrect Sort
    gameScore = Math.max(0, gameScore - 5);
    gameStreak = 0;
    
    updateCounters();
    
    // Setup Feedback
    feedbackBox.className = 'feedback-box error';
    feedbackIcon.textContent = '❌';
    
    let correctionText = binCategory;
    if (item.category === 'organic') correctionText = 'Biodegradable';
    if (item.category === 'recyclable') correctionText = 'Recyclable';
    if (item.category === 'waste') correctionText = 'Non-Recyclable';

    feedbackText.innerHTML = `<strong>Oops!</strong> ${item.icon} ${item.name} belongs to <strong>${correctionText}</strong>, not ${binCategory}.<br><span style="font-size:0.8rem; color:var(--text-secondary);">${item.tip}</span>`;
    
    // Apply Shake Animation on error
    cardElement.classList.add('error-shake');
    cardElement.style.borderColor = 'var(--color-danger)';
    
    setTimeout(() => {
      cardElement.classList.remove('error-shake');
      cardElement.style.borderColor = '';
    }, 500);
  }
}

/**
 * Loads the next item card in the UI
 */
function nextItem() {
  currentItemIndex++;
  
  if (currentItemIndex >= gameDeck.length) {
    // Reshuffle and start over
    shuffleDeck();
    currentItemIndex = 0;
  }
  
  const currentItem = gameDeck[currentItemIndex];
  const cardIcon = document.getElementById('card-icon');
  const cardName = document.getElementById('card-name');
  const cardElement = document.getElementById('current-item-card');
  
  if (cardIcon && cardName) {
    cardIcon.textContent = currentItem.icon;
    cardName.textContent = currentItem.name;
    
    // Reset mobile selection styling if any
    cardElement.classList.remove('selected-mobile-card');
    cardElement.style.border = '';
    cardElement.style.boxShadow = '';
  }
}

/**
 * Appends a small sticker tag of sorted items under the bin
 */
function addSortedItemToList(item, binCategory) {
  const listMap = {
    'organic': 'list-org',
    'recyclable': 'list-rec',
    'waste': 'list-wst'
  };
  
  const listId = listMap[binCategory];
  const listContainer = document.getElementById(listId);
  
  if (listContainer) {
    const itemTag = document.createElement('div');
    itemTag.className = 'bin-item-entry';
    itemTag.innerHTML = `<span>${item.icon}</span> ${item.name}`;
    
    // Insert at front
    listContainer.insertBefore(itemTag, listContainer.firstChild);
  }
}

/**
 * Shuffles items array in place
 */
function shuffleDeck() {
  gameDeck = [...WASTE_ITEMS];
  for (let i = gameDeck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [gameDeck[i], gameDeck[j]] = [gameDeck[j], gameDeck[i]];
  }
}

/**
 * Updates UI values for scores and streaks
 */
function updateCounters() {
  const scoreVal = document.getElementById('score-val');
  const streakVal = document.getElementById('streak-val');
  if (scoreVal) scoreVal.textContent = gameScore;
  if (streakVal) streakVal.textContent = gameStreak;
}

/**
 * Resets score and clear bin lists
 */
function resetGame() {
  gameScore = 0;
  gameStreak = 0;
  currentItemIndex = 0;
  shuffleDeck();
  updateCounters();
  
  // Hide feedback
  const feedbackBox = document.getElementById('game-feedback');
  if (feedbackBox) feedbackBox.classList.add('hidden');
  
  // Clear lists
  const listOrg = document.getElementById('list-org');
  const listRec = document.getElementById('list-rec');
  const listWst = document.getElementById('list-wst');
  
  if (listOrg) listOrg.innerHTML = '';
  if (listRec) listRec.innerHTML = '';
  if (listWst) listWst.innerHTML = '';
  
  // Set initial item
  nextItem();
}
