// ===== QUESTIONS DATA =====
const questions = [
    {
        id: 1,
        number: 1,
        text: 'Which one of the following options is NOT a property of Boolean Algebra?\nNote: + is OR, . is AND, \' is NOT',
        options: [
            'a + b = b + a',
            'a . a\' = 1',
            'a + a\' = 1',
            'a . b = b . a'
        ],
        correct: 'B',
        topic: 'Boolean Algebra',
        difficulty: 'Easy',
        year: 2026,
        explanation: 'a . a\' = 0 (not 1) because a and NOT a can never both be 1. This is the Complement Law.',
        tips: 'Remember: AND with complement = 0, OR with complement = 1',
        resources: [
            { title: 'Boolean Algebra Basics', url: 'https://www.youtube.com/watch?v=M0R8TBNSYfM' }
        ]
    },
    {
        id: 2,
        number: 2,
        text: 'In a system, numbers are represented using 4-bit two\'s complement form. Consider four numbers N1 = 1011, N2 = 1101, N3 = 1010 and N4 = 1001. Which operation will result in arithmetic overflow?',
        options: [
            'N1 + N2',
            'N2 + N3',
            'N3 - N4',
            'N1 + N4'
        ],
        correct: 'D',
        topic: 'Number Systems',
        difficulty: 'Medium',
        year: 2026,
        explanation: 'N1 = -5, N4 = -7, Sum = -12. In 4-bit 2\'s complement, range is -8 to +7, so overflow occurs!',
        tips: 'Overflow happens when adding two negatives gives positive, or two positives gives negative',
        resources: [
            { title: '2\'s Complement Overflow', url: 'https://www.youtube.com/watch?v=JLjO6y6yspE' }
        ]
    },
    {
        id: 3,
        number: 4,
        text: 'Consider the Boolean function F(A,B,C,D) = Σm(0,1,2,3,8,9,10,11). What is the minimal sum of products form?',
        options: [
            "A' + B' + C' + D'",
            "B'",
            "A' . B' + A . B",
            "A'"
        ],
        correct: 'B',
        topic: 'K-Maps',
        difficulty: 'Medium',
        year: 2026,
        explanation: 'All minterms have B\' in common. The minimal SOP expression is just B\'',
        tips: 'When all minterms share a variable complemented, it reduces to that variable',
        resources: [
            { title: 'K-Map Simplification', url: 'https://www.youtube.com/watch?v=3WkPLUKwF1o' }
        ]
    },
    {
        id: 4,
        number: 9,
        text: 'A 2-bit saturating up/down counter uses D flip-flops. For P=0 (up count) and P=1 (down count), the expressions for D₁ and D₀ are:',
        options: [
            'D₁ = P Q₁ + P̄Q₀ + Q₁Q₀, D₀ = P Q₀ + P̄Q₁ + Q₁Q̄₀',
            'D₁ = P̄ Q₁ + P̄Q₀ + Q₁Q₀, D₀ = P̄ Q̄₀ + P̄Q₁ + Q₁Q̄₀',
            'D₁ = P̄ Q̄₁ + P̄Q₀ + Q₁Q₀, D₀ = P̄ Q₀ + P̄Q₁ + Q₁Q̄₀',
            'D₁ = P Q̄₁ + P̄Q₀ + Q₁Q₀, D₀ = P Q̄₀ + P̄Q₁ + Q₁Q̄₀'
        ],
        correct: 'C',
        topic: 'Sequential Circuits',
        difficulty: 'Hard',
        year: 2026,
        explanation: 'For D flip-flops, the next state equals D input. The correct option is C after analyzing the state table.',
        tips: 'For D flip-flops, D = Next State. Write the excitation table first.',
        resources: [
            { title: 'Synchronous Counters', url: 'https://www.youtube.com/watch?v=5pfdj0L-Nbw' }
        ]
    },
    {
        id: 5,
        number: 22,
        text: 'In IEEE 754 single precision format (Sign 1-bit, Exponent 8-bit, Mantissa 23-bit), which is the largest number?',
        options: [
            'Sign:0, Exponent:0111 1111, Mantissa:111...111',
            'Sign:0, Exponent:1111 1110, Mantissa:111...111',
            'Sign:0, Exponent:1111 1111, Mantissa:111...111',
            'Sign:0, Exponent:0111 1111, Mantissa:000...000'
        ],
        correct: 'C',
        topic: 'IEEE 754',
        difficulty: 'Medium',
        year: 2024,
        explanation: 'Exponent 255 is reserved for infinity (largest possible). Option C represents infinity!',
        tips: 'Exponent 255 = INF/NaN, Exponent 254 = max normal value',
        resources: [
            { title: 'IEEE 754 Standard', url: 'https://www.youtube.com/watch?v=TxOVi7zQaHM' }
        ]
    }
];

// ===== STATE =====
let state = {
    userId: 'user_' + Math.random().toString(36).substr(2, 6),
    currentQuestion: null,
    answered: false,
    progress: {
        completed: [],
        incorrect: [],
        stats: { total: 0, correct: 0 }
    },
    startTime: null
};

// ===== DOM REFS =====
const mainContent = document.getElementById('mainContent');
const questionCount = document.getElementById('questionCount');
const accuracyDisplay = document.getElementById('accuracy');

// ===== HELPERS =====

// Get random questions (5 from the pool)
function getRandomQuestions() {
    const shuffled = [...questions].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, 5);
}

// Get next question
function getNextQuestion() {
    const completedIds = state.progress.completed.map(p => p.id);
    
    // Check for review questions
    const reviewQuestions = state.progress.incorrect.filter(p => p.needsReview);
    if (reviewQuestions.length > 0) {
        const q = questions.find(q => q.id === reviewQuestions[0].id);
        if (q) return { question: q, type: 'review' };
    }
    
    // Get new question
    const available = questions.filter(q => !completedIds.includes(q.id));
    if (available.length === 0) return null;
    
    const question = available[Math.floor(Math.random() * available.length)];
    return { question, type: 'new' };
}

// ===== RENDER FUNCTIONS =====

function renderQuestion(data) {
    if (!data) {
        renderComplete();
        return;
    }
    
    const { question, type } = data;
    state.currentQuestion = question;
    state.answered = false;
    state.startTime = Date.now();
    
    const labels = ['A', 'B', 'C', 'D'];
    let optionsHTML = question.options.map((opt, i) => `
        <button class="option-btn" data-option="${labels[i]}" onclick="selectOption('${labels[i]}')">
            <span class="label">${labels[i]}.</span>
            <span>${opt}</span>
        </button>
    `).join('');
    
    const reviewBadge = type === 'review' 
        ? '<div style="background:#fff3e0;padding:10px 16px;border-radius:8px;margin-bottom:16px;border-left:4px solid #ff9800;">🔁 Review this question - previously answered incorrectly</div>'
        : '';
    
    mainContent.innerHTML = `
        <div class="question-meta">
            <span class="question-number">Q${question.number}</span>
            <span class="topic-tag">${question.topic}</span>
            <span class="difficulty-tag ${question.difficulty.toLowerCase()}">${question.difficulty}</span>
            <span style="color:#888;font-size:14px;">GATE ${question.year}</span>
        </div>
        
        <div class="question-text">${question.text}</div>
        
        ${question.tips ? `<div style="background:#fff8e1;padding:12px 16px;border-radius:8px;margin-bottom:16px;border-left:4px solid #ffa726;">💡 <strong>Tip:</strong> ${question.tips}</div>` : ''}
        
        ${reviewBadge}
        
        <div class="options" id="optionsContainer">
            ${optionsHTML}
        </div>
        
        <div id="feedbackArea"></div>
        <div id="studyArea"></div>
    `;
    
    updateProgress();
}

function renderComplete() {
    const stats = state.progress.stats;
    mainContent.innerHTML = `
        <div class="complete-message">
            <h2>🎉 All Done!</h2>
            <p>You've completed all questions in this set.</p>
            <div class="stats">
                <div>
                    <div style="font-size:28px;font-weight:bold;color:#667eea;">${stats.total}</div>
                    <div style="color:#666;font-size:14px;">Attempted</div>
                </div>
                <div>
                    <div style="font-size:28px;font-weight:bold;color:#4CAF50;">${stats.correct}</div>
                    <div style="color:#666;font-size:14px;">Correct</div>
                </div>
                <div>
                    <div style="font-size:28px;font-weight:bold;color:#667eea;">${stats.total > 0 ? Math.round((stats.correct/stats.total)*100) : 0}%</div>
                    <div style="color:#666;font-size:14px;">Accuracy</div>
                </div>
            </div>
            <button class="btn btn-primary" onclick="resetProgress()">🔄 Practice Again</button>
            <button class="btn btn-secondary" onclick="toggleDashboard()" style="margin-left:10px;">📊 Dashboard</button>
        </div>
    `;
    updateProgress();
}

function showFeedback(isCorrect, question) {
    const feedbackArea = document.getElementById('feedbackArea');
    const correctAnswer = question.correct;
    
    let html = `
        <div class="feedback-box ${isCorrect ? 'correct' : 'wrong'}">
            <h4>${isCorrect ? '✅ Correct!' : '❌ Incorrect'}</h4>
            <p><strong>Answer:</strong> ${correctAnswer}</p>
            <p><strong>Explanation:</strong> ${question.explanation}</p>
        </div>
    `;
    
    if (!isCorrect) {
        html += `
            <div class="concept-gap">
                <strong>📚 Concept to Review:</strong> ${question.topic}
                <div style="margin-top:4px;font-size:14px;">Need to review ${question.topic} fundamentals.</div>
            </div>
            <div style="margin-top:12px;">
                <strong>📖 Study Resources:</strong>
                ${question.resources.map(r => `
                    <a href="${r.url}" target="_blank" class="resource-link">🔗 ${r.title}</a>
                `).join('')}
            </div>
            <button class="btn btn-primary" onclick="markStudied()" style="margin-top:12px;width:100%;">
                ✅ I've Studied This → Next
            </button>
        `;
    } else {
        html += `
            <button class="btn btn-primary" onclick="loadQuestion()" style="margin-top:12px;width:100%;">
                ➡️ Next Question
            </button>
        `;
    }
    
    feedbackArea.innerHTML = html;
}

// ===== ACTIONS =====

function selectOption(selected) {
    if (state.answered) return;
    state.answered = true;
    
    const question = state.currentQuestion;
    const isCorrect = selected === question.correct;
    
    // Disable all options
    document.querySelectorAll('.option-btn').forEach(btn => {
        btn.classList.add('disabled');
        const opt = btn.dataset.option;
        if (opt === question.correct) btn.classList.add('correct');
        if (opt === selected && !isCorrect) btn.classList.add('wrong');
    });
    
    // Save progress
    const completed = { id: question.id, correct: isCorrect };
    state.progress.completed.push(completed);
    state.progress.stats.total++;
    if (isCorrect) {
        state.progress.stats.correct++;
    } else {
        state.progress.incorrect.push({ id: question.id, needsReview: true });
    }
    
    showFeedback(isCorrect, question);
    updateProgress();
}

function markStudied() {
    // Remove from review list
    const q = state.currentQuestion;
    state.progress.incorrect = state.progress.incorrect.filter(p => p.id !== q.id);
    loadQuestion();
}

function loadQuestion() {
    const data = getNextQuestion();
    if (data) {
        renderQuestion(data);
    } else {
        renderComplete();
    }
}

function updateProgress() {
    const stats = state.progress.stats;
    const total = questions.length;
    const completed = state.progress.completed.length;
    questionCount.textContent = `${completed}/${total}`;
    const acc = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;
    accuracyDisplay.textContent = `Accuracy: ${acc}%`;
}

// ===== DASHBOARD =====

function toggleDashboard() {
    const dashboard = document.getElementById('dashboard');
    if (dashboard.style.display === 'none') {
        dashboard.style.display = 'flex';
        renderDashboard();
    } else {
        dashboard.style.display = 'none';
    }
}

function closeDashboard() {
    document.getElementById('dashboard').style.display = 'none';
}

function renderDashboard() {
    const stats = state.progress.stats;
    const dashboardStats = document.getElementById('dashboardStats');
    
    // Calculate topic performance
    const topicStats = {};
    state.progress.completed.forEach(p => {
        const q = questions.find(q => q.id === p.id);
        if (q) {
            if (!topicStats[q.topic]) topicStats[q.topic] = { total: 0, correct: 0 };
            topicStats[q.topic].total++;
            if (p.correct) topicStats[q.topic].correct++;
        }
    });
    
    const weakTopics = Object.entries(topicStats)
        .map(([topic, data]) => ({
            topic,
            accuracy: data.total > 0 ? Math.round((data.correct/data.total)*100) : 0,
            total: data.total
        }))
        .filter(t => t.accuracy < 60)
        .sort((a,b) => a.accuracy - b.accuracy);
    
    let weakHTML = '';
    if (weakTopics.length > 0) {
        weakHTML = `
            <h3 style="margin-top:12px;">📉 Weak Topics</h3>
            ${weakTopics.map(t => `
                <div class="weak-topic">
                    <span>${t.topic}</span>
                    <span>${t.accuracy}% (${t.total} questions)</span>
                </div>
            `).join('')}
        `;
    } else {
        weakHTML = '<p style="color:#4CAF50;margin-top:12px;">✅ No weak topics detected!</p>';
    }
    
    dashboardStats.innerHTML = `
        <div class="dashboard-stats">
            <div class="stat-box">
                <div class="value">${stats.total}</div>
                <div class="label">Attempted</div>
            </div>
            <div class="stat-box">
                <div class="value" style="color:#4CAF50;">${stats.correct}</div>
                <div class="label">Correct</div>
            </div>
            <div class="stat-box">
                <div class="value">${stats.total > 0 ? Math.round((stats.correct/stats.total)*100) : 0}%</div>
                <div class="label">Accuracy</div>
            </div>
        </div>
        <div style="margin-top:8px;">
            <strong>Completed:</strong> ${state.progress.completed.length} / ${questions.length} questions
        </div>
        ${weakHTML}
        <div style="margin-top:12px;font-size:14px;color:#666;">
            <strong>💡 Tip:</strong> Review weak topics to improve your score!
        </div>
    `;
}

function resetProgress() {
    if (!confirm('Reset all progress? This cannot be undone.')) return;
    
    state.progress = {
        completed: [],
        incorrect: [],
        stats: { total: 0, correct: 0 }
    };
    closeDashboard();
    loadQuestion();
}

// ===== KEYBOARD SHORTCUTS =====

document.addEventListener('keydown', (e) => {
    if (e.key >= '1' && e.key <= '4') {
        const options = document.querySelectorAll('.option-btn:not(.disabled)');
        const idx = parseInt(e.key) - 1;
        if (options[idx]) options[idx].click();
    }
    if (e.key === 'Enter') {
        const btn = document.querySelector('.btn-primary');
        if (btn) btn.click();
    }
    if (e.key === 'd' || e.key === 'D') {
        toggleDashboard();
    }
});

// ===== START =====
loadQuestion();
console.log('🎯 Digital Logic Practice loaded!');
console.log('⌨️ Shortcuts: 1-4 for options, Enter to continue, D for dashboard');
