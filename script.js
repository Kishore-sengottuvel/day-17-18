
const USERS_KEY = "taskManagerUsers";
const SESSION_KEY = "taskManagerCurrentUser";

// USER FUNCTIONS

function getUsers() {
    try {
        const users = JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
        return Array.isArray(users) ? users : [];
    } catch {
        return [];
    }
}

function getCurrentUser() {
    return sessionStorage.getItem(SESSION_KEY);
}

function logout() {
    sessionStorage.removeItem(SESSION_KEY);
    window.location.href = "login.html";
}

function protectPage() {
    if (!getCurrentUser()) {
        window.location.replace("login.html");
        return false;
    }
    return true;
}

// SIGN UP

const signupForm = document.getElementById("signupForm");

if (signupForm) {
    signupForm.addEventListener("submit", function(e) {
        e.preventDefault();

        const name = document.getElementById("signupName").value.trim();
        const email = document.getElementById("signupEmail").value.trim().toLowerCase();
        const password = document.getElementById("signupPassword").value;
        const confirm = document.getElementById("confirmPassword").value;
        const error = document.getElementById("signupError");

        error.textContent = "";

        if (name.length < 2) {
            error.textContent = "Enter a valid name.";
            return;
        }

        if (password.length < 6) {
            error.textContent = "Password must contain at least 6 characters.";
            return;
        }

        if (password !== confirm) {
            error.textContent = "Passwords do not match.";
            return;
        }

        const users = getUsers();

        if (users.some(user => user.email === email)) {
            error.textContent = "Email already registered.";
            return;
        }

        users.push({name, email, password});

        try {
            localStorage.setItem(USERS_KEY, JSON.stringify(users));
            alert("Account created successfully!");
            window.location.href = "login.html";
        } catch {
            error.textContent = "Could not save account.";
        }
    });
}

// LOGIN

const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", function(e) {
        e.preventDefault();

        const email = document.getElementById("loginEmail").value.trim().toLowerCase();
        const password = document.getElementById("loginPassword").value;
        const error = document.getElementById("loginError");

        const demo = email === "admin@gmail.com" && password === "123456";

        const user = getUsers().find(u =>
            u.email === email && u.password === password
        );

        if (demo || user) {
            sessionStorage.setItem(SESSION_KEY, email);
            window.location.href = "index.html";
        } else {
            error.textContent = "Invalid email or password.";
        }
    });
}

// TASK FUNCTIONS

function getTasks() {
    try {
        const tasks = JSON.parse(
            localStorage.getItem("tasks_" + getCurrentUser()) || "[]"
        );
        return Array.isArray(tasks) ? tasks : [];
    } catch {
        return [];
    }
}

function saveTasks(tasks) {
    localStorage.setItem(
        "tasks_" + getCurrentUser(),
        JSON.stringify(tasks)
    );
}

function addTask(e) {
    e.preventDefault();

    const title = document.getElementById("taskTitle").value.trim();
    const description = document.getElementById("taskDescription").value.trim();
    const deadline = document.getElementById("taskDeadline").value;
    const error = document.getElementById("taskError");

    error.textContent = "";

    const today = getToday();

    if (title.length < 3) {
        error.textContent = "Title must have at least 3 characters.";
        return;
    }

    if (!deadline) {
        error.textContent = "Please select a task deadline.";
        return;
    }

    if (deadline < today) {
        error.textContent = "Deadline cannot be in the past.";
        return;
    }

    const tasks = getTasks();

    tasks.push({
        id: Date.now(),
        title,
        description,
        deadline,
        completed: false,
        notified: false
    });

    try {
        saveTasks(tasks);
        document.getElementById("taskForm").reset();
        renderTasks();
        checkDeadlines();
    } catch {
        error.textContent = "Unable to save task.";
    }
}

// TODAY'S DATE

function getToday() {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// DEADLINE STATUS

function getDeadlineStatus(task) {
    if (task.completed) return "Completed";

    const today = getToday();

    if (task.deadline < today) return "Overdue";
    if (task.deadline === today) return "Due Today";

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    const tomorrowString =
        `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, "0")}-${String(tomorrow.getDate()).padStart(2, "0")}`;

    if (task.deadline === tomorrowString) return "Due Tomorrow";

    return "Upcoming";
}

// RENDER TASKS

function renderTasks() {
    const list = document.getElementById("taskList");

    if (!list) return;

    const tasks = getTasks();

    list.replaceChildren();

    if (tasks.length === 0) {
        const empty = document.createElement("p");
        empty.className = "empty-message";
        empty.textContent = "No tasks available. Add your first task!";
        list.appendChild(empty);
    }

    tasks.forEach(task => {
        const card = document.createElement("div");
        card.className = "task-item";

        const info = document.createElement("div");

        const heading = document.createElement("h3");
        heading.textContent = task.title;

        if (task.completed) {
            heading.classList.add("completed");
        }

        const description = document.createElement("p");
        description.textContent = task.description || "No description";

        const deadline = document.createElement("p");
        deadline.className = "deadline";

        const status = getDeadlineStatus(task);

        deadline.textContent =
            "Deadline: " + task.deadline + " | " + status;

        if (status === "Overdue") deadline.classList.add("overdue");
        else if (status === "Due Today" || status === "Due Tomorrow") deadline.classList.add("today");
        else if (status === "Completed") deadline.classList.add("completed-status");
        else deadline.classList.add("upcoming");

        info.append(heading, description, deadline);

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const complete = document.createElement("button");
        complete.className = "complete-btn";
        complete.textContent = task.completed ? "Undo" : "Complete";

        complete.addEventListener("click", () => {
            const updated = getTasks().map(t =>
                t.id === task.id ? {...t, completed: !t.completed} : t
            );
            saveTasks(updated);
            renderTasks();
            checkDeadlines();
        });

        const remove = document.createElement("button");
        remove.className = "delete-btn";
        remove.textContent = "Delete";

        remove.addEventListener("click", () => {
            if (confirm("Delete this task?")) {
                saveTasks(getTasks().filter(t => t.id !== task.id));
                renderTasks();
                checkDeadlines();
            }
        });

        actions.append(complete, remove);
        card.append(info, actions);
        list.appendChild(card);
    });

    updateStats();
    showReminders();
}

// STATISTICS

function updateStats() {
    const tasks = getTasks();

    const total = document.getElementById("totalTasks");
    const completed = document.getElementById("completedTasks");
    const pending = document.getElementById("pendingTasks");

    if (total) total.textContent = tasks.length;

    if (completed) {
        completed.textContent = tasks.filter(t => t.completed).length;
    }

    if (pending) {
        pending.textContent = tasks.filter(t => !t.completed).length;
    }
}

// REMINDER LIST

function showReminders() {
    const reminderList = document.getElementById("reminderList");

    if (!reminderList) return;

    const tasks = getTasks();
    const today = getToday();

    const reminders = tasks.filter(task =>
        !task.completed && task.deadline <= today
    );

    reminderList.replaceChildren();

    if (reminders.length === 0) {
        reminderList.textContent = "No urgent deadlines. Keep up the good work!";
        return;
    }

    reminders.forEach(task => {
        const message = document.createElement("p");
        message.textContent =
            (task.deadline < today ? "⚠️ OVERDUE: " : "🔔 DUE TODAY: ") +
            task.title;
        reminderList.appendChild(message);
    });
}

// BROWSER NOTIFICATIONS

async function enableNotifications() {
    if (!("Notification" in window)) {
        alert("Browser notifications are not supported.");
        return;
    }

    const permission = await Notification.requestPermission();

    if (permission === "granted") {
        alert("Notifications enabled!");
        checkDeadlines(true);
    } else {
        alert("Notification permission was not granted.");
    }
}

function checkDeadlines(sendNotification = false) {
    const tasks = getTasks();
    const today = getToday();

    tasks.forEach(task => {
        if (!task.completed && task.deadline <= today) {
            if (
                sendNotification &&
                "Notification" in window &&
                Notification.permission === "granted"
            ) {
                new Notification(
                    task.deadline < today ? "Task overdue!" : "Task due today!",
                    { body: task.title }
                );
            }
        }
    });
}

// PAGE INITIALIZATION

document.addEventListener("DOMContentLoaded", function() {
    const protectedPage = document.body.dataset.protected === "true";

    if (protectedPage && !protectPage()) return;

    const email = getCurrentUser();
    const user = getUsers().find(u => u.email === email);

    const welcome = document.getElementById("welcomeUser");

    if (welcome) {
        welcome.textContent = user ? user.name : "Admin";
    }

    const form = document.getElementById("taskForm");

    if (form) {
        form.addEventListener("submit", addTask);
    }

    const notificationButton =
        document.getElementById("enableNotifications");

    if (notificationButton) {
        notificationButton.addEventListener(
            "click",
            enableNotifications
        );
    }

    renderTasks();
    checkDeadlines();
});
