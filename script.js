async function sha256(message) {
    const msgBuffer = new TextEncoder().encode(message);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    return hashHex;
}

function getTime() {
    const now = new Date();
    return now.toLocaleTimeString('uk-UA', { hour12: false });
}

function addEvent(type, details) {
    const eventsList = document.getElementById('eventsList');
    const eventItem = document.createElement('div');
    eventItem.className = 'event-item';
    eventItem.innerHTML = `
        <div class="event-time">${getTime()}</div>
        <div class="event-type">${type}</div>
        <div class="event-details">${details}</div>
    `;
    eventsList.insertBefore(eventItem, eventsList.firstChild);
    
    // Обмеження кількості подій
    while (eventsList.children.length > 20) {
        eventsList.removeChild(eventsList.lastChild);
    }
}

const inputText = document.getElementById('inputText');
const hashButton = document.getElementById('hashButton');
const hashOutput = document.getElementById('hashOutput');
const hashOutputSection = document.getElementById('hashOutputSection');
const copyHashButton = document.getElementById('copyHashButton');

const decodeText = document.getElementById('decodeText');
const decodeHash = document.getElementById('decodeHash');
const decodeButton = document.getElementById('decodeButton');
const decodeOutput = document.getElementById('decodeOutput');
const decodeOutputSection = document.getElementById('decodeOutputSection');

// Генерація хешу
hashButton.addEventListener('click', async () => {
    const text = inputText.value;
    
    if (!text.trim()) {
        hashOutput.innerHTML = '<span class="placeholder">Будь ласка, введіть текст...</span>';
        hashOutputSection.style.opacity = '1';
        addEvent('Error', 'Спроба хешування порожнього тексту');
        return;
    }
    
    hashButton.disabled = true;
    hashButton.innerHTML = '<span>Обробка...</span>';
    addEvent('Processing', `Генерація хешу для тексту довжиною ${text.length} символів`);
    
    try {
        const hash = await sha256(text);
        hashOutput.innerHTML = `<span class="output-text">${hash}</span>`;
        hashOutputSection.style.opacity = '1';
        addEvent('Hash Generated', `Успішно згенеровано хеш: ${hash.substring(0, 16)}...`);
    } catch (error) {
        hashOutput.innerHTML = '<span class="placeholder">Помилка генерації хешу</span>';
        addEvent('Error', 'Помилка під час генерації хешу');
    }
    
    hashButton.disabled = false;
    hashButton.innerHTML = '<span>Згенерувати хеш</span>';
});

// Копіювання хешу
copyHashButton.addEventListener('click', () => {
    const hashText = hashOutput.querySelector('.output-text');
    
    if (hashText) {
        navigator.clipboard.writeText(hashText.textContent).then(() => {
            copyHashButton.textContent = 'Скопійовано!';
            copyHashButton.classList.add('copied');
            addEvent('Copy', 'Хеш скопійовано до буфера обміну');
            
            setTimeout(() => {
                copyHashButton.textContent = 'Копіювати';
                copyHashButton.classList.remove('copied');
            }, 2000);
        }).catch(() => {
            addEvent('Error', 'Помилка копіювання до буфера');
        });
    }
});

// Перевірка хешу
decodeButton.addEventListener('click', async () => {
    const text = decodeText.value.trim();
    const hash = decodeHash.value.trim().toLowerCase();
    
    if (!text || !hash) {
        decodeOutput.innerHTML = '<span class="placeholder">Заповніть обидва поля...</span>';
        decodeOutputSection.style.opacity = '1';
        addEvent('Error', 'Спроба перевірки з порожніми полями');
        return;
    }
    
    if (hash.length !== 64) {
        decodeOutput.innerHTML = '<span class="placeholder">Некоректна довжина хешу (має бути 64 символи)</span>';
        decodeOutputSection.style.opacity = '1';
        addEvent('Error', 'Некоректний формат хешу');
        return;
    }
    
    decodeButton.disabled = true;
    decodeButton.innerHTML = '<span>Перевірка...</span>';
    addEvent('Verification', `Перевірка збігу для тексту: "${text.substring(0, 30)}..."`);
    
    try {
        const generatedHash = await sha256(text);
        const match = generatedHash === hash;
        
        if (match) {
            decodeOutput.innerHTML = '<span class="output-text">✓ ЗБІГ ПІДТВЕРДЖЕНО! Текст відповідає хешу.</span>';
            addEvent('Match Found', `Хеш підтверджено для тексту: "${text.substring(0, 30)}..."`);
        } else {
            decodeOutput.innerHTML = '<span class="output-text">✗ Збігу не знайдено. Текст НЕ відповідає хешу.</span>';
            addEvent('No Match', 'Хеш не співпадає з введеним текстом');
        }
        decodeOutputSection.style.opacity = '1';
    } catch (error) {
        decodeOutput.innerHTML = '<span class="placeholder">Помилка перевірки</span>';
        addEvent('Error', 'Помилка під час перевірки хешу');
    }
    
    decodeButton.disabled = false;
    decodeButton.innerHTML = '<span>Перевірити збіг</span>';
});

// Ctrl+Enter для генерації
inputText.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && e.ctrlKey) {
        hashButton.click();
    }
});

// Початкова подія
addEvent('System Init', 'SHA-256 Generator v2.0 ініціалізовано');