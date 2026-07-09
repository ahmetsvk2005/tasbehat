// State Variables
let recitationData = {};
let currentSet = "";
let currentIndex = 0;

// DOM Elements
const setSelect = document.getElementById('setSelect');
const cardNotes = document.getElementById('cardNotes');
const cardContent = document.getElementById('cardContent');
const cardProgress = document.getElementById('cardProgress');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');

const toggleArabic = document.getElementById('toggleArabic');
const toggleTranslit = document.getElementById('toggleTranslit');
const toggleTranslation = document.getElementById('toggleTranslation');

// 1. Fetch and Parse XML Data
async function loadXMLData() {
    try {
        const response = await fetch('data/recitations.xml');
        const text = await response.text();

        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(text, "application/xml");

        const sets = xmlDoc.getElementsByTagName('set');
        setSelect.innerHTML = '';

        for (let i = 0; i < sets.length; i++) {
            const setNode = sets[i];
            const setId = setNode.getAttribute('id');
            const setName = setNode.getAttribute('name');

            const option = document.createElement('option');
            option.value = setId;
            option.textContent = setName;
            setSelect.appendChild(option);

            recitationData[setId] = [];
            const cards = setNode.getElementsByTagName('card');

            for (let j = 0; j < cards.length; j++) {
                const cardNode = cards[j];
                recitationData[setId].push({
                    notes: cardNode.getElementsByTagName('notes')[0]?.textContent || '',
                    arabic: cardNode.getElementsByTagName('arabic')[0]?.textContent || '',
                    transliteration: cardNode.getElementsByTagName('transliteration')[0]?.textContent || '',
                    translation: cardNode.getElementsByTagName('translation')[0]?.textContent || ''
                });
            }
        }

        if (sets.length > 0) {
            currentSet = sets[0].getAttribute('id');
            currentIndex = 0;
            renderCard();
        }

    } catch (error) {
        console.error("Error fetching/parsing XML:", error);
        cardContent.innerHTML = `<p class="text-red-400 text-center">Error loading XML data file.</p>`;
    }
}

// 2. Render Card Logic
function renderCard() {
    const cards = recitationData[currentSet];
    if (!cards || cards.length === 0) return;

    const card = cards[currentIndex];

    prevBtn.disabled = currentIndex === 0;
    nextBtn.disabled = currentIndex === cards.length - 1;
    cardProgress.innerText = `${currentIndex + 1} / ${cards.length}`;

    if (card.notes) {
        cardNotes.innerHTML = `<span class="inline-block bg-emerald-500/10 text-emerald-400 text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-full border border-emerald-500/20">${card.notes}</span>`;
    } else {
        cardNotes.innerHTML = '';
    }

    let html = '';
    if (toggleArabic.checked) {
        html += `<p class="arabic-text text-right text-3xl leading-loose text-slate-100 tracking-wide whitespace-pre-wrap" dir="rtl">${card.arabic}</p>`;
    }
    if (toggleTranslit.checked) {
        html += `<p class="text-slate-300 italic text-center text-base md:text-lg leading-relaxed pt-2 whitespace-pre-wrap">${card.transliteration}</p>`;
    }
    if (toggleTranslation.checked) {
        html += `<p class="text-slate-400 text-center text-sm md:text-base border-t border-slate-700/50 pt-3 whitespace-pre-wrap">${card.translation}</p>`;
    }
    if(!toggleArabic.checked && !toggleTranslit.checked && !toggleTranslation.checked) {
        html = `<p class="text-slate-500 text-center italic">Please select at least one view layer above.</p>`;
    }

    cardContent.innerHTML = html;
}

// 3. Handlers & Listeners
setSelect.addEventListener('change', (e) => {
    currentSet = e.target.value;
    currentIndex = 0;
    renderCard();
});

prevBtn.addEventListener('click', () => { if(currentIndex > 0) { currentIndex--; renderCard(); } });
nextBtn.addEventListener('click', () => { if(currentIndex < recitationData[currentSet].length - 1) { currentIndex++; renderCard(); } });

[toggleArabic, toggleTranslit, toggleTranslation].forEach(checkbox => {
    checkbox.addEventListener('change', renderCard);
});

// Initialize App Content
window.addEventListener('DOMContentLoaded', loadXMLData);

// 4. Service Worker Pipeline
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js')
            .then(reg => console.log('Service Worker Operational!'))
            .catch(err => console.error('Service Worker Registration Failed:', err));
    });
}