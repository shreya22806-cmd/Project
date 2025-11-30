// --- GLOBAL VARIABLES ---
let allQuestions = []; // Container for fetched data
let quizQuestions = []; // The selected 15 questions
let currentQuestionIndex = 0;
let score = 0;
let userAnswers = []; // Stores details for the review page

// --- DOM ELEMENTS ---
const landingPage = document.getElementById('landing-page');
const quizPage = document.getElementById('quiz-page');
const resultPage = document.getElementById('result-page');

const questionText = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');
const nextButton = document.getElementById('next-button');
const progressBarFill = document.getElementById('progress-bar-fill');
const questionNumberDisplay = document.getElementById('question-number');

// --- 1. INITIALIZATION (FETCHING DATA) ---
document.addEventListener('DOMContentLoaded', () => {
    fetchQuestions();
});

async function fetchQuestions() {
    try {
        // Fetching the external file
        const response = await fetch('questions.json');
        
        // Check if the fetch was successful
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        allQuestions = await response.json();
        console.log("Questions loaded successfully:", allQuestions.length);
        
        // Enable the start button only after data is loaded
        const startBtn = document.querySelector('#landing-page button');
        if(startBtn) startBtn.disabled = false;

    } catch (error) {
        console.error("Error loading questions:", error);
        document.querySelector('#landing-page h1').textContent = "Error Loading Quiz";
        document.querySelector('#landing-page p').innerHTML = `
            Could not load questions.json.<br>
            <strong>Tip:</strong> You must run this using a Local Server (like VS Code Live Server), not by double-clicking the file.
        `;
        document.querySelector('#landing-page p').style.color = "var(--error)";
    }
}

// --- 2. START QUIZ ---
function startQuiz() {
    if (allQuestions.length === 0) {
        alert("Questions contain no data or failed to load.");
        return;
    }

    // Shuffle and pick 15 questions
    quizQuestions = allQuestions.sort(() => 0.5 - Math.random()).slice(0, 15);
    
    // Reset State
    currentQuestionIndex = 0;
    score = 0;
    userAnswers = [];
    
    // UI Transitions
    landingPage.classList.remove('active');
    landingPage.classList.add('hidden');
    quizPage.classList.remove('hidden');
    quizPage.classList.add('active');
    
    loadQuestion();
}

// --- 3. LOAD QUESTION ---
function loadQuestion() {
    const data = quizQuestions[currentQuestionIndex];
    
    // Update Progress Bar & Text
    const progressPercent = ((currentQuestionIndex + 1) / quizQuestions.length) * 100;
    progressBarFill.style.width = `${progressPercent}%`;
    questionNumberDisplay.textContent = `Question ${currentQuestionIndex + 1}`;
    
    // Set Question Text
    questionText.textContent = data.question;
    
    // Clear old options
    optionsContainer.innerHTML = '';
    
    // Disable Next Button until selection
    nextButton.disabled = true;

    // Generate Options
    data.options.forEach((option, index) => {
        // Create the card container (label)
        const label = document.createElement('label');
        label.className = 'option-card';
        
        const radio = document.createElement('input');
        radio.type = 'radio';
        radio.name = 'answer';
        radio.value = index;
        
        // Event Listener: Enable button and style selection
        radio.addEventListener('change', () => {
            nextButton.disabled = false;
            // Visual highlight for selected card
            document.querySelectorAll('.option-card').forEach(card => card.classList.remove('selected'));
            label.classList.add('selected');
        });

        const textSpan = document.createElement('span');
        textSpan.textContent = option;

        label.appendChild(radio);
        label.appendChild(textSpan);
        optionsContainer.appendChild(label);
    });
}

// --- 4. NEXT QUESTION ---
function nextQuestion() {
    const selectedOption = document.querySelector('input[name="answer"]:checked');
    if (!selectedOption) return;

    const answerIndex = parseInt(selectedOption.value);
    const currentQuizData = quizQuestions[currentQuestionIndex];

    // Check Answer
    const isCorrect = answerIndex === currentQuizData.answer;
    if (isCorrect) score++;

    // Save data for review
    userAnswers.push({
        question: currentQuizData.question,
        selected: currentQuizData.options[answerIndex],
        correct: currentQuizData.options[currentQuizData.answer],
        isCorrect: isCorrect
    });

    // Move to next or finish
    currentQuestionIndex++;
    if (currentQuestionIndex < quizQuestions.length) {
        loadQuestion();
    } else {
        showResults();
    }
}

// --- 5. SHOW RESULTS ---
function showResults() {
    quizPage.classList.add('hidden');
    quizPage.classList.remove('active');
    resultPage.classList.remove('hidden');
    resultPage.classList.add('active');

    // Update Scores
    document.getElementById('marks').textContent = score;
    document.getElementById('correct-count').textContent = score;
    document.getElementById('incorrect-count').textContent = 15 - score;

    // Generate Review List
    const reviewContainer = document.getElementById('review-container');
    reviewContainer.innerHTML = ''; // clear previous

    userAnswers.forEach((item, index) => {
        const div = document.createElement('div');
        div.className = 'review-item';
        
        const statusColor = item.isCorrect ? 'text-success' : 'text-error';
        const statusIcon = item.isCorrect ? '✔' : '✘';

        div.innerHTML = `
            <div class="review-question">${index + 1}. ${item.question}</div>
            <div class="ans-label">Your Answer: <span class="ans-text ${statusColor}">${item.selected} ${statusIcon}</span></div>
            ${!item.isCorrect ? `<div class="ans-label">Correct Answer: <span class="ans-text text-success">${item.correct}</span></div>` : ''}
        `;
        reviewContainer.appendChild(div);
    });
}

// --- 6. RESTART ---
function restartQuiz() {
    window.location.reload(); 
}