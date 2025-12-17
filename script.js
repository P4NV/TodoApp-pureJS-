let tasks = [];

        function formatDate(dateString) {
            if (!dateString) return 'No deadline';
            const date = new Date(dateString);
            return date.toLocaleString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        }

        function createTaskCard(task) {
            const card = document.createElement('div');
            card.className = 'task-card';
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
                    </div>
                </div>
            `;

            card.addEventListener('click', function() {
                this.classList.toggle('expanded');
            });

            return card;
        }

        function renderTasks() {
            const taskList = document.getElementById('taskList');
            
            if (tasks.length === 0) {
                taskList.innerHTML = `
                    <div class="empty-state">
                        <div class="empty-state-icon">[ _ ]</div>
                        <div>No tasks yet. Create one above!</div>
                    </div>
                `;
                return;
            }

            taskList.innerHTML = '';
            tasks.forEach(task => {
                taskList.appendChild(createTaskCard(task));
            });
        }

        document.getElementById('taskForm').addEventListener('submit', function(e) {
            e.preventDefault();
            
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
        });

        // Initialize
        renderTasks();