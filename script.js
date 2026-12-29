let mode = 'english';
let currentMatter = '';
let timerInterval, totalSeconds = 0, timeLeft = 0;
let currentTopperTab = 'english';
let isCustomSelected = false;
let timerStarted = false;
let originalText = ""; // Upar le aaya - taaki Restart me error na aaye

let ENGLISH_MATTERS = [];
let KRUTIDEV_MATTERS = [];

function escapeHtml(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

async function loadMetersFromTxt() {
    try {
        let kRes = await fetch('krutidev-meters.txt');
        let kText = await kRes.text();
        KRUTIDEV_MATTERS = kText.split('===NEXT===').map(s => s.trim()).filter(s => s.length > 0);

        let eRes = await fetch('english-meters.txt');
        let eText = await eRes.text();
        ENGLISH_MATTERS = eText.split('===NEXT===').map(s => s.trim()).filter(s => s.length > 0);

        if (!document.getElementById('testPage').classList.contains('hidden')) {
            setupMatterList();
            loadMatter();
        }
    } catch (err) {
        console.log('TXT load nahi hui:', err);
    }
}

function openMode(m) {
    mode = m;
    document.getElementById('home').classList.add('hidden');
    document.getElementById('testPage').classList.remove('hidden');
    document.getElementById('resultPage').classList.add('hidden');
    document.getElementById('modeTitle').innerText = m === 'english' ? 'ENGLISH TYPING TEST' : 'KRUTIDEV TYPING TEST';
    if (m === 'english') document.getElementById('radioEnglish').checked = true;
    else document.getElementById('radioKrutidev').checked = true;
    setupMatterList();
    loadMatter();
}

function goHome() {
    clearInterval(timerInterval);
    timerStarted = false;
    document.getElementById('home').classList.remove('hidden');
    document.getElementById('testPage').classList.add('hidden');
    document.getElementById('resultPage').classList.add('hidden');
    loadTopper();
}

// ===== RESTART - Result se wapas Matter / Time Select page par =====
function restartTyping() {
    clearInterval(timerInterval);
    timerStarted = false;
    originalText = "";
    document.getElementById('resultPage').classList.add('hidden');
    document.getElementById('testPage').classList.remove('hidden');
    document.getElementById('typing').value = '';
    document.getElementById('typing').disabled = true;
    document.getElementById('timer').innerText = '00:00';
    setupMatterList();
    loadMatter();
}

function switchMode(newMode) {
    mode = newMode;
    document.getElementById('modeTitle').innerText = newMode === 'english' ? 'ENGLISH TYPING TEST' : 'KRUTIDEV TYPING TEST';
    clearInterval(timerInterval);
    timerStarted = false;
    originalText = "";
    document.getElementById('timer').innerText = '00:00';
    document.getElementById('typing').value = '';
    document.getElementById('typing').disabled = true;
    setupMatterList();
    loadMatter();
}

function getMeterLabel(text, index) {
    let num = String(index + 1).padStart(2, '0');
    let clean = String(text || '').replace(/\s+/g, ' ').trim();
    let firstWords = clean.split(' ').slice(0, 5).join(' ');
    if (mode === 'krutidev') return num + ' A ' + firstWords + ' ---';
    else return num + ' | ' + firstWords + '...';
}

function setupMatterList() {
    let sel = document.getElementById('matterSelect');
    sel.innerHTML = '';
    let list = mode === 'english' ? ENGLISH_MATTERS : KRUTIDEV_MATTERS;
    if (list.length === 0) {
        let o = document.createElement('option'); o.text = 'Loading Meters...'; sel.appendChild(o);
        loadMetersFromTxt();
        return;
    }
    list.forEach((mt, i) => {
        let o = document.createElement('option'); o.value = i; o.text = getMeterLabel(mt, i); sel.appendChild(o);
    });
    let co = document.createElement('option'); co.value = 'custom'; co.text = '✏️ Custom Matter'; sel.appendChild(co);
    document.getElementById('customBox').classList.add('hidden');
    isCustomSelected = false;
    if (mode === 'krutidev') sel.classList.add('krutidev-font');
    else sel.classList.remove('krutidev-font');
}

function onMatterChange() {
    let val = document.getElementById('matterSelect').value;
    if (val === 'custom') {
        isCustomSelected = true;
        document.getElementById('customBox').classList.remove('hidden');
        document.getElementById('display').innerText = 'Please paste your custom matter below and click Use Custom Matter.';
        document.getElementById('typing').value = '';
        document.getElementById('customMatter').focus();
    } else {
        isCustomSelected = false;
        document.getElementById('customBox').classList.add('hidden');
        loadMatter();
    }
}

function loadMatter() {
    let idx = document.getElementById('matterSelect').value;
    if (idx === 'custom') return;
    let display = document.getElementById('display');
    let typingBox = document.getElementById('typing');
    originalText = ""; // FIX - Naya matter aate hi purana clear
    if (mode === 'krutidev') {
        currentMatter = KRUTIDEV_MATTERS[idx];
        display.innerText = currentMatter;
        display.classList.add('krutidev-font');
        typingBox.classList.add('krutidev-font');
    } else {
        currentMatter = ENGLISH_MATTERS[idx];
        display.innerText = currentMatter;
        display.classList.remove('krutidev-font');
        typingBox.classList.remove('krutidev-font');
    }
    typingBox.value = '';
    display.scrollTop = 0;
    // ===== AUTO SCROLL SETUP - JS se hi style de diya, HTML chhedne ki jarurat nahi =====
    display.style.maxHeight = '150px';
    display.style.overflowY = 'auto';
    display.style.scrollBehavior = 'smooth';
    display.style.lineHeight = '2.1';
}

function useCustom() {
    let c = document.getElementById('customMatter').value.trim();
    if (!c) { alert('Please paste custom matter first'); return; }
    currentMatter = c;
    originalText = "";
    document.getElementById('display').innerText = currentMatter;
    document.getElementById('typing').value = '';
    if (mode === 'krutidev') {
        document.getElementById('display').classList.add('krutidev-font');
        document.getElementById('typing').classList.add('krutidev-font');
    } else {
        document.getElementById('display').classList.remove('krutidev-font');
        document.getElementById('typing').classList.remove('krutidev-font');
    }
    alert('Custom Matter Applied!');
}

function startTest() {
    if (isCustomSelected && !currentMatter) { alert('Please paste custom matter and click Use Custom Matter'); return; }
    totalSeconds = parseInt(document.getElementById('timeSelect').value) * 60;
    timeLeft = totalSeconds;
    timerStarted = false;
    originalText = "";
    let tb = document.getElementById('typing');
    tb.disabled = false; tb.value = ''; tb.focus();
    clearInterval(timerInterval);
    document.getElementById('timer').innerText = String(Math.floor(timeLeft / 60)).padStart(2, '0') + ':00';
    // Test start hote hi display ko upar le aao
    document.getElementById('display').scrollTop = 0;
}

function startTimerNow() {
    if (timerStarted) return;
    timerStarted = true;
    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        timeLeft--;
        let m = Math.floor(timeLeft / 60), s = timeLeft % 60;
        document.getElementById('timer').innerText = String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
        if (timeLeft <= 0) { clearInterval(timerInterval); finishTest(); }
    }, 1000);
}

function checkTyping(){
    startTimerNow(); // FIX - Typing shuru karte hi timer chalega
    let typedBox = document.getElementById('typing');
    let displayBox = document.getElementById('display');
    let typed = typedBox.value;
    if(!originalText){
        originalText = displayBox.innerText.trim();
    }
    if(!originalText) return;
    let originalWords = originalText.split(/\s+/);
    let typedWords = typed.split(' ');
    let currentWordIndex = typedWords.length - 1;
    if(currentWordIndex < 0) currentWordIndex = 0;
    let html = '';
    originalWords.forEach((word, i) => {
        let typedWord = typedWords[i] || '';
        let wordHtml = '';
        for(let j = 0; j < word.length; j++){
            let ch = word[j];
            let cls = '';
            if(j < typedWord.length){
                if(typedWord[j] === ch) cls = 'correct';
                else cls = 'wrong';
            }
            wordHtml += `<span class="${cls}">${ch}</span>`;
        }
        if(i === currentWordIndex){
            html += `<span class="current-word">${wordHtml}</span> `;
        } else {
            html += `<span>${wordHtml}</span> `;
        }
    });
    displayBox.innerHTML = html;

    // ===== AUTO SCROLL FIX - Yahi main kaam hai =====
    let currentEl = displayBox.querySelector('.current-word');
    if(currentEl){
        currentEl.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
    }
}

function finishTest() {
    clearInterval(timerInterval);
    timerStarted = false;
    let typed = document.getElementById('typing').value;
    let totalMin = parseInt(document.getElementById('timeSelect').value);
    let elapsedMin = (totalMin * 60 - timeLeft) / 60;
    if (elapsedMin < 0.1) elapsedMin = totalMin;
    let typedWords = typed.trim() ? typed.trim().split(/\s+/) : [];
    let matterWords = currentMatter.split(' ');
    let pCount = parseInt(localStorage.getItem('dctc_practice_count') || '0') + 1;
    localStorage.setItem('dctc_practice_count', pCount);
    let totalTypedWords = typedWords.length;
    let totalTypedKeysWith = typed.length;
    let totalTypedKeysWithout = typed.replace(/\s/g, '').length;
    let correctWords = 0, correctKeysWith = 0, correctKeysWithout = 0;
    for (let i = 0; i < totalTypedWords; i++) {
        if (typedWords[i] === matterWords[i]) {
            correctWords++;
            correctKeysWithout += typedWords[i].length;
            correctKeysWith += typedWords[i].length + 1;
        }
    }
    if (correctKeysWith > 0) correctKeysWith = correctKeysWith - 1;
    let wrongWords = totalTypedWords - correctWords;
    let errors = wrongWords;
    let acc = totalTypedWords > 0 ? Math.round((correctWords / totalTypedWords) * 100) : 0;
    let grossWPM = Math.round(totalTypedWords / elapsedMin);
    let grossWPH = grossWPM * 60;
    let grossKPHWith = Math.round((totalTypedKeysWith / elapsedMin) * 60);
    let grossKPHWithout = Math.round((totalTypedKeysWithout / elapsedMin) * 60);
    let netWPM = Math.round(correctWords / elapsedMin);
    let netWPH = netWPM * 60;
    let netKPHWith = Math.round((correctKeysWith / elapsedMin) * 60);
    let netKPHWithout = Math.round((correctKeysWithout / elapsedMin) * 60);
    let netKPM = Math.round(correctKeysWith / elapsedMin);
    let netKPH = netKPHWith;
    document.getElementById('testPage').classList.add('hidden');
    document.getElementById('resultPage').classList.remove('hidden');
    let nameVal = document.getElementById('userName').value.trim() || 'Student';
    document.getElementById('rNameShow').innerText = nameVal;
    document.getElementById('rPracticeNo').innerText = pCount;
    document.getElementById('rTimeShow').innerText = totalMin + ' Min';
    document.getElementById('rDateShow').innerText = new Date().toLocaleDateString('en-IN');
    document.getElementById('rGrossWords').innerText = totalTypedWords;
    document.getElementById('rGrossWPM').innerText = grossWPM;
    document.getElementById('rGrossWPH').innerText = grossWPH;
    document.getElementById('rGrossKeysWith').innerText = totalTypedKeysWith;
    document.getElementById('rGrossKPHWith').innerText = grossKPHWith;
    document.getElementById('rGrossKeysWithout').innerText = totalTypedKeysWithout;
    document.getElementById('rGrossKPHWithout').innerText = grossKPHWithout;
    document.getElementById('rAcc').innerText = acc + '%';
    document.getElementById('rErr').innerText = errors;
    document.getElementById('rErr2').innerText = errors;
    document.getElementById('rCorrectWrong').innerText = correctWords + ' - ' + wrongWords;
    document.getElementById('rNetWords').innerText = correctWords;
    document.getElementById('rNetWPM').innerText = netWPM;
    document.getElementById('rNetWPH').innerText = netWPH;
    document.getElementById('rNetKeysWith').innerText = correctKeysWith;
    document.getElementById('rNetKPHWith').innerText = netKPHWith;
    document.getElementById('rNetKeysWithout').innerText = correctKeysWithout;
    document.getElementById('rNetKPHWithout').innerText = netKPHWithout;
    document.getElementById('rKPM').innerText = netKPM;
    document.getElementById('rKPH').innerText = netKPH;
    document.getElementById('rWPM').innerText = netWPM;
    document.getElementById('rWPH').innerText = netWPH;
    document.getElementById('rGrossKPH').innerText = grossKPHWith;
    document.getElementById('rNetKPH').innerText = netKPH;
    document.getElementById('rGrossKeys').innerText = totalTypedKeysWith;
    document.getElementById('rNetKeys').innerText = correctKeysWith;
    document.getElementById('rKey').innerText = totalTypedKeysWith;
    document.getElementById('rWord').innerText = totalTypedWords;
    document.getElementById('officialLine').innerText = 'You have typed total ' + totalTypedKeysWith + ' keys in ' + totalMin + ' min. As per CTSP exam rules your total speed is ' + netKPH + ' KPH. Congratulations, you can clear CTSP ' + (netKPH >= 10000 ? '10000' : netKPH >= 8000 ? '8000' : '5000') + ' KPH exam.';
    let passBox = document.getElementById('resPassBox');
    if (netKPH >= 5000) { passBox.innerText = 'Result : PASS'; passBox.style.background = '#0a8a3a'; }
    else { passBox.innerText = 'Result : FAIL - Keep Practicing'; passBox.style.background = '#d00'; }
    let mot = '';
    if (netKPH >= 10000) mot = '🏆 You Are a Topper! You Crossed 10000 KPH';
    else if (netKPH >= 8000) mot = '🎉 Great! You Can Clear 8000 KPH';
    else if (netKPH >= 5000) mot = '🎉 Good! You Can Clear 5000 KPH';
    else mot = 'Keep Practicing, You Are Close to 5000 KPH';
    document.getElementById('motivation').innerText = mot;
    window._lastResult = { kph: netKPH, grossKph: grossKPHWith, wpm: netWPM, grossWpm: grossWPM, acc: acc, correctWords: correctWords, totalWords: totalTypedWords, correctKeys: correctKeysWith, totalKeys: totalTypedKeysWith, grossKPHWithout: grossKPHWithout, netKPHWithout: netKPHWithout, wrongWords: wrongWords, practiceNo: pCount, grossKeysWithout: totalTypedKeysWithout, netKeysWithout: correctKeysWithout };
}

function saveTopper() {
    let name = document.getElementById('userName').value.trim() || 'Student';
    let list = JSON.parse(localStorage.getItem('dctc_topper') || '[]');
    list.push({ name: name, kph: window._lastResult.kph, mode: mode, date: Date.now() });
    localStorage.setItem('dctc_topper', JSON.stringify(list));
    loadTopper();
}

function downloadResult(){
    let nameInput = document.getElementById('userName');
    let name = nameInput.value.trim();
    if(!name){
        alert('Write your name first');
        nameInput.focus();
        return;
    }
    document.getElementById('rNameShow').innerText = name.toUpperCase();

    let safeName = name.replace(/[^a-zA-Z0-9 ]/g, '').trim().replace(/\s+/g, '_');
    let fileName = 'DCTC_Result_' + safeName + '.pdf';
    let element = document.getElementById('resultPrintArea');

    // Pehle element ko scroll se bahar nikalo, taaki photo poori aaye
    window.scrollTo(0, 0);

    html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        scrollY: 0,
        windowWidth: element.scrollWidth,
        windowHeight: element.scrollHeight
    }).then(canvas => {
        let imgData = canvas.toDataURL('image/jpeg', 1.0);
        // A4 size - mm me
        let pdf = new jspdf.jsPDF('p', 'mm', 'a4');
        let pageWidth = 210;
        let pageHeight = 297;
        // Photo ko A4 me fit karo - chahe kitna bhi bada ho, 1 page me hi aayega
        let imgWidth = pageWidth;
        let imgHeight = (canvas.height * pageWidth) / canvas.width;
        if (imgHeight > pageHeight) {
            imgHeight = pageHeight;
            imgWidth = (canvas.width * pageHeight) / canvas.height;
        }
        let x = (pageWidth - imgWidth) / 2;
        pdf.addImage(imgData, 'JPEG', x, 0, imgWidth, imgHeight);
        pdf.save(fileName);
    });
}

// Print - Sirf 1 baar
function printResult() {
    let name = document.getElementById('userName').value.trim();
    if (!name) { alert('Write your name first.'); document.getElementById('userName').focus(); return; }
    document.getElementById('rNameShow').innerText = name.toUpperCase();
    window.print();
}

function showTopperTab(tab) {
    currentTopperTab = tab;
    document.getElementById('tabEng').classList.toggle('active', tab === 'english');
    document.getElementById('tabHin').classList.toggle('active', tab === 'krutidev');
    document.getElementById('topperEnglish').classList.toggle('hidden', tab !== 'english');
    document.getElementById('topperHindi').classList.toggle('hidden', tab !== 'krutidev');
}

function makeTopperTable(arr) {
    if (arr.length === 0) return '<p style="text-align:center;color:#888">No topper this week</p>';
    let medals = ['🥇', '🥈', '🥉'];
    let h = '<table><tr><th>Rank</th><th>Name</th><th>KPH</th></tr>';
    arr.slice(0, 10).forEach((r, i) => {
        h += '<tr><td>' + (medals[i] || (i + 1)) + '</td><td>' + r.name + '</td><td>' + r.kph + '</td></tr>';
    });
    return h + '</table>';
}

function loadTopper() {
    let list = JSON.parse(localStorage.getItem('dctc_topper') || '[]');
    let sevenDaysAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);
    list = list.filter(r => r.date && r.date >= sevenDaysAgo);
    localStorage.setItem('dctc_topper', JSON.stringify(list));
    list.sort((a, b) => b.kph - a.kph);
    let eng = list.filter(r => r.mode === 'english');
    let hin = list.filter(r => r.mode === 'krutidev');
    document.getElementById('topperEnglish').innerHTML = makeTopperTable(eng);
    document.getElementById('topperHindi').innerHTML = makeTopperTable(hin);
    showTopperTab(currentTopperTab);
}

loadMetersFromTxt();
loadTopper();
