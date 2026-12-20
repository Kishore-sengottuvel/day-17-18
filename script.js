
const USERS_KEY = "taskManagerUsers";
const SESSION_KEY = "taskManagerCurrentUser";

// Get users safely
function getUsers() {
    try {
        const users = JSON.parse(
            localStorage.getItem(USERS_KEY) || "[]"
        );

        return Array.isArray(users) ? users : [];
    } catch {
        return [];
    }
}

// Get logged-in account
function getCurrentUser() {
    return sessionStorage.getItem(SESSION_KEY);
}

// Create new account
const signupForm = document.getElementById("signupForm");

if (signupForm) {
    signupForm.addEventListener("submit", function(event) {
        event.preventDefault();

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
            error.textContent = "Password must have at least 6 characters.";
            return;
        }

        if (password !== confirm) {
            error.textContent = "Passwords do not match.";
            return;
        }

        const users = getUsers();

        if (users.some(user => user.email === email)) {
            error.textContent = "Email already registered. Please login.";
            return;
        }

        users.push({ name, email, password });

        try {
            localStorage.setItem(
                USERS_KEY,
                JSON.stringify(users)
            );
        } catch {
            error.textContent = "Could not save account. Check browser storage.";
            return;
        }

        alert("Account created successfully! Please login.");
        window.location.href = "login.html";
    });
}

// Login
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const email = document.getElementById("loginEmail").value.trim().toLowerCase();
        const password = document.getElementById("loginPassword").value;
        const error = document.getElementById("loginError");

        error.textContent = "";

        const demoMatch =
            email === "admin@gmail.com" && password === "123456";

        const registeredUser = getUsers().find(user =>
            user.email === email && user.password === password
        );

        if (demoMatch || registeredUser) {
            sessionStorage.setItem(SESSION_KEY, email);
            window.location.href = "index.html";
        } else {
            error.textContent = "Invalid email or password. Try again.";
        }
    });
}

// Logout
function logout() {
    sessionStorage.removeItem(SESSION_KEY);
    window.location.href = "login.html";
}

// Protect dashboard
function protectPage() {
    if (!getCurrentUser()) {
        window.location.replace("login.html");
        return false;
    }

    return true;
}

// Get tasks for logged-in account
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

// Save tasks
function saveTasks(tasks) {
    try {
        localStorage.setItem(
            "tasks_" + getCurrentUser(),
            JSON.stringify(tasks)
        );
        return true;
    } catch {
        alert("Could not save tasks. Check browser storage.");
        return false;
    }
}

// Add task
function addTask(event) {
    event.preventDefault();

    const title = document.getElementById("taskTitle").value.trim();

    const description = document.getElementById("taskDescription").value.trim();

    const deadline = document.getElementById("taskDeadline").value;

    const error = document.getElementById("taskError");

    error.textContent = "";

    if (title.length < 3) {
        error.textContent = "Task title must have at least 3 characters.";
        return;
    }

    if (!deadline) {
        error.textContent = "Please select a deadline.";
        return;
    }

    const tasks = getTasks();

    tasks.push({
        id: Date.now(),
        title: title,
        description: description,
        deadline: deadline,
        completed: false
    });

    if (!saveTasks(tasks)) return;

    document.getElementById("taskForm").reset();

    renderTasks();
}

// Display tasks
function renderTasks() {
    const list = document.getElementById("taskList");

    if (!list) return;

    const tasks = getTasks();

    list.replaceChildren();

    if (tasks.length === 0) {
        const empty = document.createElement("p");

        empty.textContent = "No tasks yet. Add your first task!";

        list.appendChild(empty);
    }

    tasks.forEach(task => {

        const card = document.createElement("div");

        card.className = "task";

        // Task title
        const heading = document.createElement("h3");

        heading.textContent = task.title;

        if (task.completed) {
            heading.className = "completed";
        }

        // Task description
        const description = document.createElement("p");

        description.textContent =
            task.description || "No description";

        // Task deadline
        const deadline = document.createElement("p");

        deadline.className = "deadline";

        if (task.deadline) {

            const date = new Date(task.deadline);

            if (!isNaN(date.getTime())) {

                deadline.textContent =
                    "📅 Deadline: " +
                    date.toLocaleString();

                if (task.completed) {
                    deadline.classList.add("completed-status");
                } else if (date.getTime() < Date.now()) {
                    deadline.classList.add("overdue");
                    deadline.textContent += " (Overdue)";
                } else {
                    deadline.classList.add("upcoming");
                }

            } else {
                deadline.textContent = "Invalid deadline";
            }

        } else {
            deadline.textContent = "No deadline set";
        }

        // Complete button
        const complete = document.createElement("button");

        complete.className = "complete";

        complete.textContent = task.completed ? "Undo" : "Complete";

        complete.addEventListener("click", () => {

            const updated = getTasks().map(item =>
                item.id === task.id
                    ? { ...item, completed: !item.completed }
                    : item
            );

            if (saveTasks(updated)) {
                renderTasks();
            }
        });

        // Delete button
        const remove = document.createElement("button");

        remove.className = "delete";

        remove.textContent = "Delete";

        remove.addEventListener("click", () => {

            const updated = getTasks().filter(
                item => item.id !== task.id
            );

            if (saveTasks(updated)) {
                renderTasks();
            }
        });

        // Add everything to task card
        card.append(
            heading,
            description,
            deadline,
            complete,
            remove
        );

        list.appendChild(card);
    });

    updateStats();
}

// Dashboard statistics
function updateStats() {

    const tasks = getTasks();

    const total = document.getElementById("totalTasks");

    const completed = document.getElementById("completedTasks");

    const pending = document.getElementById("pendingTasks");

    if (total) {
        total.textContent = tasks.length;
    }

    if (completed) {
        completed.textContent =
            tasks.filter(t => t.completed).length;
    }

    if (pending) {
        pending.textContent =
            tasks.filter(t => !t.completed).length;
    }
}

// Start page
document.addEventListener("DOMContentLoaded", function() {

    const isProtected =
        document.body.dataset.protected === "true";

    if (isProtected && !protectPage()) {
        return;
    }

    const currentEmail = getCurrentUser();

    const user = getUsers().find(item =>
        item.email === currentEmail
    );

    const welcome = document.getElementById("welcomeUser");

    if (welcome) {
        welcome.textContent = user ? user.name : "Admin";
    }

    // Task form
    const taskForm = document.getElementById("taskForm");

    if (taskForm) {
        taskForm.addEventListener("submit", addTask);
    }

    // Display tasks
    renderTasks();

    // Update statistics
    updateStats();
});
