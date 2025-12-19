let tasks = [];

        function formatDate(dateString) {
            if (!dateString) return 'No deadline';
            try {
                const date = new Date(dateString);
                if (isNaN(date.getTime())) {
                    return 'Invalid date';
                }
                return date.toLocaleString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                });
            } catch (error) {
                return 'Invalid date';
            }
        }

        function createTaskCard(task) {
            const card = document.createElement('div');
            card.className = `task-card ${task.completed ? 'completed' : ''}`;
            card.dataset.id = task.id;
            
            card.innerHTML = `
                <div class="task-header">
                    <div class="task-title">${task.title}</div>
                    <div class="task-indicator"></div>
                </div>
                <div class="task-details">
                    <div class="task-content">
                        <div class="task-description">${task.description}</div>
                        <div class="task-meta">
                            <div class="meta-item">
                                <div class="meta-label">Created</div>
                                <div class="meta-value">${formatDate(task.createdAt)}</div>
                            </div>
                            <div class="meta-item">
                                <div class="meta-label">Deadline</div>
                                <div class="meta-value">${formatDate(task.deadline)}</div>
                            </div>
                        </div>
                        <button class="complete-btn">${task.completed ? 'Undo' : 'Complete'}</button>
                        <button class="delete-btn">Delete</button>
                    </div>
                </div>
            `;

            const header = card.querySelector('.task-header');
            header.addEventListener('click', function() {
                card.classList.toggle('expanded');
            });

            return card;
        }


        function renderTasks(filter = 'all') {
            const taskList = document.getElementById('taskList');
            
            let filteredTasks = tasks;
            if (filter === 'completed') {
                filteredTasks = tasks.filter(task => task.completed);
            } else if (filter === 'uncompleted') {
                filteredTasks = tasks.filter(task => !task.completed);
            }

            if (filteredTasks.length === 0) {
                taskList.innerHTML = `
                    <div class="empty-state">
                        <div class="empty-state-icon">[ _ ]</div>
                        <div>No tasks for this filter.</div>
                    </div>
                `;
                return;
            }

            taskList.innerHTML = '';
            filteredTasks.forEach(task => {
                taskList.appendChild(createTaskCard(task));
            });
        }

        function toggleTaskCompleted(taskId) {
            const task = tasks.find(t => t.id == taskId);
            if (task) {
                task.completed = !task.completed;
            }
            renderTasks();
        }

        function deleteTask(taskId) {
            tasks = tasks.filter(t => t.id != taskId);
            renderTasks();
        }

        document.getElementById('taskList').addEventListener('click', function(e) {
            if (e.target.classList.contains('complete-btn')) {
                const taskId = e.target.closest('.task-card').dataset.id;
                toggleTaskCompleted(taskId);
            }
            if (e.target.classList.contains('delete-btn')) {
                const taskId = e.target.closest('.task-card').dataset.id;
                deleteTask(taskId);
            }
        });

        document.getElementById('taskForm').addEventListener('submit', function(e) {
            e.preventDefault();
            
            try {
                const title = document.getElementById('title').value;
                const description = document.getElementById('description').value;
                const deadline = document.getElementById('deadline').value;
                const createdAt = new Date().toISOString();

                const task = {
                    id: Date.now(),
                    title: title,
                    description: description,
                    createdAt: createdAt,
                    deadline: deadline || null,
                    completed: false
                };

                tasks.push(task);
                renderTasks();
                
                this.reset();
                
                // Scroll to bottom of overview
                const overview = document.getElementById('overviewContainer');
                overview.scrollTop = overview.scrollHeight;
            } catch (error) {
                alert('An error occurred while creating the task. Please check your input and try again.');
            }
        });

        // Initialize
        renderTasks();

        flatpickr("#deadline", {
            enableTime: true,
            dateFormat: "Y-m-d H:i",
            minDate: "today"
        });

        const calendarEl = document.getElementById('calendar');
        const taskListEl = document.getElementById('taskList');
        const calendarBtn = document.querySelector('.nav-container button:nth-child(2)');
        const homeBtn = document.querySelector('.nav-container button:nth-child(1)');

        let calendar;

        calendarBtn.addEventListener('click', function(e) {
            e.preventDefault();
            taskListEl.style.display = 'none';
            calendarEl.style.display = 'block';

            const events = [];
            tasks.forEach(task => {
                events.push({
                    title: task.title,
                    start: task.createdAt,
                    allDay: true,
                    className: 'created'
                });
                if (task.deadline) {
                    events.push({
                        title: task.title,
                        start: task.deadline,
                        allDay: true,
                        className: 'deadline'
                    });
                }
            });

            if (!calendar) {
                calendar = new FullCalendar.Calendar(calendarEl, {
                    initialView: 'dayGridMonth',
                    events: events,
                    eventClick: function(info) {
                        alert('Task: ' + info.event.title);
                    },
                    dayCellDidMount: function(info) {
                        const date = info.date.toISOString().slice(0, 10);
                        const hasCreatedTask = tasks.some(task => task.createdAt.slice(0, 10) === date);
                        const hasDeadlineTask = tasks.some(task => task.deadline && task.deadline.slice(0, 10) === date);

                        if (info.isToday) {
                            info.el.style.backgroundColor = '#1a1a2e';
                        }

                        if (hasCreatedTask) {
                            info.el.style.border = '2px solid green';
                        }
                        if (hasDeadlineTask) {
                            info.el.style.border = '2px solid red';
                        }
                    }
                });
                calendar.render();
            } else {
                calendar.removeAllEvents();
                calendar.addEventSource(events);
            }
        });

        homeBtn.addEventListener('click', function(e) {
            e.preventDefault();
            calendarEl.style.display = 'none';
            taskListEl.style.display = 'block';
        });

        document.getElementById('filter-all').addEventListener('click', () => renderTasks('all'));
        document.getElementById('filter-completed').addEventListener('click', () => renderTasks('completed'));
        document.getElementById('filter-uncompleted').addEventListener('click', () => renderTasks('uncompleted'));