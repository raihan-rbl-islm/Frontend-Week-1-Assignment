const taskInput = document.getElementById('taskInput');
const addTaskButton = document.getElementById('addBtn');
const totalTaskCount = document.getElementById('totalCount');
const taskGrid = document.getElementById('taskGrid');

let tasks = [];
const TIMEOUT_DURATION = 20 * 1000;
let liveTimerInterval;

function getFormattedDate(dateObj) {
    const day = dateObj.getDate();
    const year = dateObj.getFullYear();
    const month = dateObj.toLocaleString('en-US', { month: 'short' });

    let suffix = "th";
    if (day === 1 || day == 21 || day == 31) suffix = "st";
    else if (day === 2 || day === 22) suffix = "nd";
    else if (day === 3 || day === 23) suffix = "rd";

    return `${day}${suffix} ${month} ${year}`;
}

function formatTimeLeft(ms) {
    if (ms <= 0) return "00:00";
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

function init() {
    const saved = localStorage.getItem('myTasks');
    if (saved) {
        tasks = JSON.parse(saved);
        
        const now = Date.now();
        tasks = tasks.filter(task => task.expiresAt > now);
        saveToLocalStorage();
    }
    renderUI();
    liveTimerInterval = setInterval(updateAllTimers, 1000);
}

function saveToLocalStorage() {
    localStorage.setItem('myTasks', JSON.stringify(tasks));
}

function renderUI() {
    taskGrid.innerHTML = '';
    totalTaskCount.textContent = tasks.length;

    tasks.forEach(task => {
        const card = document.createElement('div');
        card.classList.add('task-card');
        card.dataset.id = task.id;

        const timeLeft = task.expiresAt - Date.now();

        card.innerHTML = `
            <div class="countdown-timer">${formatTimeLeft(timeLeft)}</div>
            <div class="task-detail">${task.text}</div>
            <div class="action-buttons">
                <button class="edit-btn" onclick="editTask(${task.id})">Edit</button>
                <button class="delete-btn" onclick="deleteTask(${task.id})">Delete</button>
            </div>
            <div class="time-added">${task.formattedTime}</div>
        `;

        taskGrid.appendChild(card);
        
        setTimeout(() => {
            deleteTask(task.id);
        }, Math.max(0, timeLeft));
    });
}

function updateAllTimers() {
    const cards = document.querySelectorAll('.task-card');
    const now = Date.now();

    cards.forEach(card => {
        const id = parseInt(card.dataset.id);
        const task = tasks.find(t => t.id === id);
        if (task) {
            const timerElement = card.querySelector('.countdown-timer');
            const timeLeft = task.expiresAt - now;
            timerElement.textContent = formatTimeLeft(timeLeft);
        }
    });
}

function addTask () {
    const text = taskInput.value.trim();
    if (!text) {
        alert("Task Details Cannot Be Empty");
        return;
    }

    const now = new Date();
    
    const newTask = {
        id: Date.now(),
        text: text,
        formattedTime: getFormattedDate(now),
        expiresAt: now.getTime() + TIMEOUT_DURATION
    };

    tasks.push(newTask);
    saveToLocalStorage();
    taskInput.value = '';
    renderUI();
}
addTaskButton.addEventListener('click', addTask);

window.deleteTask = function(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveToLocalStorage();
    renderUI();
};

window.editTask = function(id) {
    const taskIndex = tasks.findIndex(t => t.id === id);

    const cardElement = document.querySelector(`.task-card[data-id="${id}"]`);
    if (!cardElement) return;

    const detailDiv = cardElement.querySelector('.task-detail');
    const editBtn = cardElement.querySelector('.edit-btn');

    const inputField = document.createElement('input');
    inputField.type = 'text';
    inputField.value = tasks[taskIndex].text;
    inputField.className = 'edit-input';

    cardElement.replaceChild(inputField, detailDiv);
    
    inputField.focus();

    editBtn.textContent = 'Save';
    editBtn.style.backgroundColor = '#28a745';

    editBtn.onclick = function() {
        const newText = inputField.value.trim();

        if (!newText) {
            alert("Task Details Cannot Be Empty");
            return;
        }
        tasks[taskIndex].text = newText;
        saveToLocalStorage(); 
        renderUI();
    };
};

init();