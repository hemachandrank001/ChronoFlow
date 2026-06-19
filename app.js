/**
 * ChronoFlow - Application State & Logic
 */

document.addEventListener('DOMContentLoaded', () => {
  // --- STATE ---
  let deadlines = [];
  let currentView = 'dashboard'; // 'dashboard' | 'calendar'
  let searchQuery = '';
  let selectedCategory = 'all';
  let selectedPriority = 'all';
  let sortOrder = 'date-asc'; // 'date-asc' | 'date-desc' | 'priority-desc'
  
  // Theme State
  let theme = localStorage.getItem('theme') || 'dark';

  // Calendar Navigation State
  let calendarCurrentDate = new Date();
  let calendarSelectedDateStr = null; // YYYY-MM-DD

  // Timer reference
  let countdownInterval = null;

  // --- DOM ELEMENTS ---
  const btnNavDashboard = document.getElementById('btn-nav-dashboard');
  const btnNavCalendar = document.getElementById('btn-nav-calendar');
  const panelDashboard = document.getElementById('panel-dashboard');
  const panelCalendar = document.getElementById('panel-calendar');
  const themeToggle = document.getElementById('theme-toggle');
  
  const currentDateDisplay = document.getElementById('current-date-display');
  const btnNewDeadline = document.getElementById('btn-new-deadline');
  
  // Stats
  const nextDeadlineTitle = document.getElementById('next-deadline-title');
  const nextDeadlineMeta = document.getElementById('next-deadline-meta');
  const nextPriorityBadge = document.getElementById('next-priority-badge');
  const cdHours = document.getElementById('cd-hours');
  const cdMinutes = document.getElementById('cd-minutes');
  const cdSeconds = document.getElementById('cd-seconds');
  
  const statProgressCircle = document.getElementById('stat-progress-circle');
  const statProgressPercent = document.getElementById('stat-progress-percent');
  const statProgressRatio = document.getElementById('stat-progress-ratio');
  
  const insightOverdue = document.getElementById('insight-overdue');
  const insightToday = document.getElementById('insight-today');
  const insightCompleted = document.getElementById('insight-completed');
  
  // Controls
  const searchInput = document.getElementById('search-input');
  const filterCategory = document.getElementById('filter-category');
  const filterPriority = document.getElementById('filter-priority');
  const sortOrderSelect = document.getElementById('sort-order');
  
  // Dashboard Sections
  const secOverdue = document.getElementById('sec-overdue');
  const listOverdue = document.getElementById('list-overdue');
  const secToday = document.getElementById('sec-today');
  const listToday = document.getElementById('list-today');
  const listWeek = document.getElementById('list-week');
  const listNextWeek = document.getElementById('list-next-week');
  const listLater = document.getElementById('list-later');
  const listUpcomingEmpty = document.getElementById('list-upcoming-empty');
  
  // Calendar View Elements
  const calMonthYear = document.getElementById('cal-month-year');
  const calPrevMonth = document.getElementById('cal-prev-month');
  const calNextMonth = document.getElementById('cal-next-month');
  const calendarDaysGrid = document.getElementById('calendar-days-grid');
  const calendarDayDetailsPanel = document.getElementById('calendar-day-details-panel');
  const selectedDayTitle = document.getElementById('selected-day-title');
  const selectedDayList = document.getElementById('selected-day-list');
  const closeDayDetails = document.getElementById('close-day-details');
  
  // Dialogs
  const deadlineDialog = document.getElementById('deadline-dialog');
  const deadlineForm = document.getElementById('deadline-form');
  const editIdInput = document.getElementById('edit-id');
  const inputTitle = document.getElementById('input-title');
  const inputDate = document.getElementById('input-date');
  const inputTime = document.getElementById('input-time');
  const inputCategory = document.getElementById('input-category');
  const inputDesc = document.getElementById('input-desc');
  const btnCloseDialog = document.getElementById('btn-close-dialog');
  const btnCancelDialog = document.getElementById('btn-cancel-dialog');
  
  const detailsDialog = document.getElementById('details-dialog');
  const detailsPriority = document.getElementById('details-priority');
  const detailsTitle = document.getElementById('details-title');
  const detailsCategory = document.getElementById('details-category');
  const detailsDate = document.getElementById('details-date');
  const detailsTime = document.getElementById('details-time');
  const detailsCountdownMsg = document.getElementById('details-countdown-msg');
  const detailsDesc = document.getElementById('details-desc');
  const btnCloseDetails = document.getElementById('btn-close-details');
  const btnDeleteDeadline = document.getElementById('btn-delete-deadline');
  const btnEditDeadline = document.getElementById('btn-edit-deadline');
  const btnCompleteToggle = document.getElementById('btn-complete-toggle');
  const btnCompleteText = document.getElementById('btn-complete-text');
  
  const toastContainer = document.getElementById('toast-container');

  // Currently inspected deadline ID
  let activeInspectedId = null;

  // --- INITIALIZATION ---
  function init() {
    // 1. Theme application
    document.body.setAttribute('data-theme', theme);
    updateThemeUI();

    // 2. Format current date in header
    updateHeaderDate();

    // 3. Load deadlines from localStorage
    loadDeadlines();

    // 4. Default input date to today
    const todayStr = getTodayDateString();
    inputDate.value = todayStr;

    // 5. Setup event listeners
    setupEventListeners();

    // 6. Initial render
    render();

    // 7. Start live countdown interval
    startGlobalCountdown();
    
    // Lucide Icons initialization
    lucide.createIcons();
  }

  // --- LOCALSTORAGE & SEED DATA ---
  function loadDeadlines() {
    const stored = localStorage.getItem('deadlines');
    if (stored) {
      deadlines = JSON.parse(stored);
    } else {
      // Seed data to make the app look stunning immediately
      const today = getTodayDateString();
      const tomorrow = getOffsetDateString(1);
      const inThreeDays = getOffsetDateString(3);
      const nextWeek = getOffsetDateString(8);

      deadlines = [
        {
          id: 'seed-1',
          title: 'Submit Project Proposal Pitch',
          description: 'Review slide deck with the design team. Include new layouts and target milestones.',
          dueDate: tomorrow,
          dueTime: '14:00',
          category: 'Work',
          priority: 'high',
          completed: false,
          completedAt: null
        },
        {
          id: 'seed-2',
          title: 'Prepare Weekly Grocery List',
          description: 'Weekly meal prep planning. Keep it low-carb!',
          dueDate: today,
          dueTime: '19:30',
          category: 'Personal',
          priority: 'medium',
          completed: false,
          completedAt: null
        },
        {
          id: 'seed-3',
          title: 'JavaScript Exam Preparation',
          description: 'Study closures, event loop mechanics, and async patterns.',
          dueDate: inThreeDays,
          dueTime: '09:00',
          category: 'Study',
          priority: 'low',
          completed: false,
          completedAt: null
        },
        {
          id: 'seed-4',
          title: 'Renew Web Server Subscription',
          description: 'Process payment before server auto-expires.',
          dueDate: nextWeek,
          dueTime: '23:59',
          category: 'Finance',
          priority: 'high',
          completed: true,
          completedAt: new Date().toISOString()
        }
      ];
      saveDeadlines();
    }
  }

  function saveDeadlines() {
    localStorage.setItem('deadlines', JSON.stringify(deadlines));
  }

  // --- THEME ---
  function toggleTheme() {
    theme = theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('theme', theme);
    document.body.setAttribute('data-theme', theme);
    updateThemeUI();
  }

  function updateThemeUI() {
    const icon = themeToggle.querySelector('i');
    const label = themeToggle.querySelector('span');
    if (theme === 'light') {
      icon.setAttribute('data-lucide', 'sun');
      label.textContent = 'Light Mode';
    } else {
      icon.setAttribute('data-lucide', 'moon');
      label.textContent = 'Dark Mode';
    }
    lucide.createIcons();
  }

  // --- EVENTS ---
  function setupEventListeners() {
    // Navigation Views
    btnNavDashboard.addEventListener('click', () => switchView('dashboard'));
    btnNavCalendar.addEventListener('click', () => switchView('calendar'));

    // Theme Toggle
    themeToggle.addEventListener('click', toggleTheme);

    // Controls: Search & Filters
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      render();
    });
    filterCategory.addEventListener('change', (e) => {
      selectedCategory = e.target.value;
      render();
    });
    filterPriority.addEventListener('change', (e) => {
      selectedPriority = e.target.value;
      render();
    });
    sortOrderSelect.addEventListener('change', (e) => {
      sortOrder = e.target.value;
      render();
    });

    // Add dialog open/close
    btnNewDeadline.addEventListener('click', () => {
      openDeadlineDialog();
    });

    btnCloseDialog.addEventListener('click', () => {
      deadlineDialog.close();
    });

    btnCancelDialog.addEventListener('click', () => {
      deadlineDialog.close();
    });

    // Form Submit
    deadlineForm.addEventListener('submit', (e) => {
      e.preventDefault();
      saveDeadlineFromForm();
    });

    // Details Modal actions
    btnCloseDetails.addEventListener('click', () => {
      detailsDialog.close();
    });

    btnDeleteDeadline.addEventListener('click', () => {
      if (activeInspectedId) {
        deleteDeadline(activeInspectedId);
        detailsDialog.close();
      }
    });

    btnEditDeadline.addEventListener('click', () => {
      if (activeInspectedId) {
        const item = deadlines.find(d => d.id === activeInspectedId);
        detailsDialog.close();
        openDeadlineDialog(item);
      }
    });

    btnCompleteToggle.addEventListener('click', () => {
      if (activeInspectedId) {
        toggleComplete(activeInspectedId);
        // Refresh details modal content
        const item = deadlines.find(d => d.id === activeInspectedId);
        updateDetailsModalContent(item);
      }
    });

    // Calendar Navigation
    calPrevMonth.addEventListener('click', () => {
      calendarCurrentDate.setMonth(calendarCurrentDate.getMonth() - 1);
      renderCalendar();
    });
    calNextMonth.addEventListener('click', () => {
      calendarCurrentDate.setMonth(calendarCurrentDate.getMonth() + 1);
      renderCalendar();
    });

    closeDayDetails.addEventListener('click', () => {
      calendarDayDetailsPanel.classList.add('hidden');
      calendarSelectedDateStr = null;
      renderCalendarDays();
    });

    // Dialog Backdrop light-dismiss logic (Fallback for safari/older browser compatibility)
    setupDialogDismissFallback(deadlineDialog);
    setupDialogDismissFallback(detailsDialog);
  }

  function setupDialogDismissFallback(dialogEl) {
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      dialogEl.addEventListener('click', (event) => {
        if (event.target !== dialogEl) return;
        
        const rect = dialogEl.getBoundingClientRect();
        const isDialogContent = (
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width
        );

        if (isDialogContent) return;
        dialogEl.close();
      });
    }
  }

  // --- VIEWS ---
  function switchView(view) {
    currentView = view;
    if (view === 'dashboard') {
      btnNavDashboard.classList.add('active');
      btnNavCalendar.classList.remove('active');
      panelDashboard.classList.add('active');
      panelCalendar.classList.remove('active');
    } else {
      btnNavDashboard.classList.remove('active');
      btnNavCalendar.classList.add('active');
      panelDashboard.classList.remove('active');
      panelCalendar.classList.add('active');
      renderCalendar();
    }
  }

  // --- TOAST SYSTEM ---
  function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let iconName = 'check-circle';
    if (type === 'warning') iconName = 'alert-triangle';
    if (type === 'info') iconName = 'info';

    toast.innerHTML = `
      <i data-lucide="${iconName}"></i>
      <span>${message}</span>
    `;
    
    toastContainer.appendChild(toast);
    lucide.createIcons();

    setTimeout(() => {
      toast.style.animation = 'slideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) reverse forwards';
      setTimeout(() => {
        toast.remove();
      }, 300);
    }, 3000);
  }

  // --- BUSINESS LOGIC: SAVE, EDIT, DELETE, COMPLETE ---
  function openDeadlineDialog(item = null) {
    deadlineForm.reset();
    
    if (item) {
      // Edit mode
      document.getElementById('dialog-title').textContent = 'Edit Deadline';
      editIdInput.value = item.id;
      inputTitle.value = item.title;
      inputDate.value = item.dueDate;
      inputTime.value = item.dueTime;
      inputCategory.value = item.category;
      inputDesc.value = item.description || '';
      
      const radioBtn = document.querySelector(`.priority-selector input[value="${item.priority}"]`);
      if (radioBtn) radioBtn.checked = true;
      
      document.getElementById('btn-save-deadline').textContent = 'Save Changes';
    } else {
      // Create mode
      document.getElementById('dialog-title').textContent = 'New Deadline';
      editIdInput.value = '';
      inputDate.value = getTodayDateString();
      inputTime.value = '23:59';
      document.querySelector(`.priority-selector input[value="medium"]`).checked = true;
      document.getElementById('btn-save-deadline').textContent = 'Save Deadline';
    }
    
    deadlineDialog.showModal();
  }

  function saveDeadlineFromForm() {
    const id = editIdInput.value;
    const title = inputTitle.value.trim();
    const dueDate = inputDate.value;
    const dueTime = inputTime.value;
    const category = inputCategory.value;
    const priority = document.querySelector('.priority-selector input[name="priority"]:checked').value;
    const description = inputDesc.value.trim();

    if (!title || !dueDate || !dueTime) {
      showToast('Please fill out all required fields', 'warning');
      return;
    }

    if (id) {
      // Update
      const index = deadlines.findIndex(d => d.id === id);
      if (index !== -1) {
        deadlines[index] = {
          ...deadlines[index],
          title,
          dueDate,
          dueTime,
          category,
          priority,
          description
        };
        showToast('Deadline updated successfully!');
      }
    } else {
      // Create
      const newDeadline = {
        id: 'dl-' + Date.now() + Math.random().toString(36).substr(2, 5),
        title,
        dueDate,
        dueTime,
        category,
        priority,
        description,
        completed: false,
        completedAt: null
      };
      deadlines.push(newDeadline);
      showToast('Deadline added successfully!');
    }

    saveDeadlines();
    deadlineDialog.close();
    render();
  }

  function deleteDeadline(id) {
    const index = deadlines.findIndex(d => d.id === id);
    if (index !== -1) {
      const deletedTitle = deadlines[index].title;
      deadlines.splice(index, 1);
      saveDeadlines();
      showToast(`Deleted: "${deletedTitle}"`, 'info');
      render();
    }
  }

  function toggleComplete(id) {
    const index = deadlines.findIndex(d => d.id === id);
    if (index !== -1) {
      const isNowCompleted = !deadlines[index].completed;
      deadlines[index].completed = isNowCompleted;
      deadlines[index].completedAt = isNowCompleted ? new Date().toISOString() : null;
      saveDeadlines();
      
      const title = deadlines[index].title;
      if (isNowCompleted) {
        showToast(`Completed: "${title}"! 🎉`);
      } else {
        showToast(`Reopened: "${title}"`);
      }
      
      render();
    }
  }

  function openDetailsModal(id) {
    const item = deadlines.find(d => d.id === id);
    if (!item) return;
    activeInspectedId = id;
    updateDetailsModalContent(item);
    detailsDialog.showModal();
  }

  function updateDetailsModalContent(item) {
    // Priority badge
    detailsPriority.className = `badge ${item.priority}`;
    detailsPriority.textContent = item.priority;

    detailsTitle.textContent = item.title;
    
    // Complete/strike state
    if (item.completed) {
      detailsTitle.style.textDecoration = 'line-through';
      detailsTitle.style.opacity = '0.5';
      btnCompleteText.textContent = 'Reopen Deadline';
      btnCompleteToggle.className = 'btn btn-secondary';
      btnCompleteToggle.querySelector('i').setAttribute('data-lucide', 'rotate-ccw');
    } else {
      detailsTitle.style.textDecoration = 'none';
      detailsTitle.style.opacity = '1';
      btnCompleteText.textContent = 'Mark Complete';
      btnCompleteToggle.className = 'btn btn-teal';
      btnCompleteToggle.querySelector('i').setAttribute('data-lucide', 'check-circle-2');
    }

    detailsCategory.textContent = item.category;
    
    // Format Date & Time beautifully
    detailsDate.textContent = formatDateStringBeautiful(item.dueDate);
    detailsTime.textContent = formatTimeString12Hr(item.dueTime);

    // Countdown / status info
    detailsCountdownMsg.className = 'details-countdown-alert';
    const countdownInfo = getDeadlineTimeRemaining(item);
    
    if (item.completed) {
      detailsCountdownMsg.classList.add('completed');
      detailsCountdownMsg.querySelector('i').setAttribute('data-lucide', 'check-circle');
      detailsCountdownMsg.querySelector('span').textContent = `Completed on ${formatDateStringBeautiful(item.completedAt?.split('T')[0] || '')}`;
    } else if (countdownInfo.overdue) {
      detailsCountdownMsg.classList.add('urgent');
      detailsCountdownMsg.querySelector('i').setAttribute('data-lucide', 'alert-triangle');
      detailsCountdownMsg.querySelector('span').textContent = `Overdue by ${countdownInfo.hours}h ${countdownInfo.minutes}m`;
    } else {
      detailsCountdownMsg.querySelector('i').setAttribute('data-lucide', 'hourglass');
      if (countdownInfo.days > 0) {
        detailsCountdownMsg.querySelector('span').textContent = `Due in ${countdownInfo.days} days, ${countdownInfo.hours} hours`;
      } else {
        detailsCountdownMsg.querySelector('span').textContent = `Due in ${countdownInfo.hours}h ${countdownInfo.minutes}m`;
        if (item.priority === 'high' || countdownInfo.hours < 4) {
          detailsCountdownMsg.classList.add('urgent');
        }
      }
    }

    detailsDesc.textContent = item.description || 'No description provided.';
    lucide.createIcons();
  }

  // --- RENDER CONTROLLER ---
  function render() {
    updateStats();
    if (currentView === 'dashboard') {
      renderDashboard();
    } else {
      renderCalendar();
    }
  }

  // --- STATS CALCULATION ---
  function updateStats() {
    const now = new Date();
    const todayStr = getTodayDateString();
    
    let overdueCount = 0;
    let todayCount = 0;
    let completedThisWeekCount = 0;
    let totalActive = 0;
    let completedTotal = 0;
    
    const startOfWeek = getStartOfWeekDate();

    deadlines.forEach(item => {
      const dueDateTime = new Date(`${item.dueDate}T${item.dueTime}`);
      
      if (item.completed) {
        completedTotal++;
        if (item.completedAt) {
          const compDate = new Date(item.completedAt);
          if (compDate >= startOfWeek) {
            completedThisWeekCount++;
          }
        }
      } else {
        totalActive++;
        if (dueDateTime < now) {
          overdueCount++;
        } else if (item.dueDate === todayStr) {
          todayCount++;
        }
      }
    });

    // Update Quick Insights UI
    insightOverdue.textContent = overdueCount;
    insightToday.textContent = todayCount;
    insightCompleted.textContent = completedThisWeekCount;

    // Progress circle (Completed / Total)
    const grandTotal = totalActive + completedTotal;
    const ratioText = `${completedTotal} / ${grandTotal} Done`;
    statProgressRatio.textContent = ratioText;
    
    let percent = 0;
    if (grandTotal > 0) {
      percent = Math.round((completedTotal / grandTotal) * 100);
    }
    statProgressPercent.textContent = `${percent}%`;

    // Radial stroke offset
    // Circumference is 2 * pi * r (r=40) = 251.2
    const circumference = 251.2;
    const offset = circumference - (percent / 100) * circumference;
    statProgressCircle.style.strokeDashoffset = offset;

    // Highlight radial color if 100% completed
    if (percent === 100 && grandTotal > 0) {
      statProgressCircle.style.stroke = 'var(--color-complete)';
    } else {
      statProgressCircle.style.stroke = 'var(--color-low)';
    }
  }

  // --- LIVE NEXT URGENT TIMER ---
  function startGlobalCountdown() {
    if (countdownInterval) clearInterval(countdownInterval);

    function tick() {
      const now = new Date();
      
      // Filter active, non-completed, non-overdue deadlines
      const activeUpcoming = deadlines.filter(item => {
        if (item.completed) return false;
        const dueDateTime = new Date(`${item.dueDate}T${item.dueTime}`);
        return dueDateTime > now;
      });

      // Sort by closest due date & time
      activeUpcoming.sort((a, b) => {
        const dateA = new Date(`${a.dueDate}T${a.dueTime}`);
        const dateB = new Date(`${b.dueDate}T${b.dueTime}`);
        return dateA - dateB;
      });

      const nextItem = activeUpcoming[0];

      if (!nextItem) {
        nextDeadlineTitle.textContent = 'No upcoming deadlines';
        nextDeadlineMeta.textContent = 'Enjoy your free time!';
        nextPriorityBadge.classList.add('hidden');
        cdHours.textContent = '00';
        cdMinutes.textContent = '00';
        cdSeconds.textContent = '00';
        return;
      }

      // Populate next urgent info
      nextPriorityBadge.classList.remove('hidden');
      nextPriorityBadge.className = `badge badge-pulse ${nextItem.priority}`;
      nextPriorityBadge.textContent = nextItem.priority;
      
      nextDeadlineTitle.textContent = nextItem.title;
      nextDeadlineMeta.textContent = `${formatDateStringBeautiful(nextItem.dueDate)} at ${formatTimeString12Hr(nextItem.dueTime)}`;

      // Calculate time remaining
      const dueDateTime = new Date(`${nextItem.dueDate}T${nextItem.dueTime}`);
      const diffMs = dueDateTime - now;
      
      const totalSeconds = Math.floor(diffMs / 1000);
      const hours = Math.floor(totalSeconds / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      // Update timer UI
      cdHours.textContent = String(hours).padStart(2, '0');
      cdMinutes.textContent = String(minutes).padStart(2, '0');
      cdSeconds.textContent = String(seconds).padStart(2, '0');
    }

    tick();
    countdownInterval = setInterval(tick, 1000);
  }

  // --- DASHBOARD RENDERER ---
  function renderDashboard() {
    const filtered = getFilteredAndSortedDeadlines();
    const todayStr = getTodayDateString();
    const now = new Date();

    // Grouping
    const overdueList = [];
    const todayList = [];
    const weekList = [];
    const nextWeekList = [];
    const laterList = [];

    filtered.forEach(item => {
      if (item.completed) {
        // We place completed tasks at the bottom of their respective date groupings
        // or just sort them to the end of lists. For this layout, we group active vs completed.
      }
      
      const dueDateTime = new Date(`${item.dueDate}T${item.dueTime}`);
      const timeDiff = dueDateTime - now;

      if (!item.completed && dueDateTime < now) {
        overdueList.push(item);
      } else if (item.dueDate === todayStr) {
        todayList.push(item);
      } else {
        // Upcoming groups:
        // 0 to 7 days = This Week
        // 7 to 14 days = Next Week
        // 14+ days = Later
        const oneDayMs = 24 * 60 * 60 * 1000;
        const daysRemaining = Math.ceil(timeDiff / oneDayMs);

        if (daysRemaining <= 7) {
          weekList.push(item);
        } else if (daysRemaining <= 14) {
          nextWeekList.push(item);
        } else {
          laterList.push(item);
        }
      }
    });

    // 1. Render Overdue
    if (overdueList.length > 0) {
      secOverdue.classList.remove('hidden');
      renderDeadlineListElement(listOverdue, overdueList);
    } else {
      secOverdue.classList.add('hidden');
    }

    // 2. Render Today
    if (todayList.length > 0) {
      renderDeadlineListElement(listToday, todayList);
    } else {
      listToday.innerHTML = `<div class="empty-state">No deadlines due today. Keep it up!</div>`;
    }

    // 3. Render Upcoming lists
    renderDeadlineListElement(listWeek, weekList);
    renderDeadlineListElement(listNextWeek, nextWeekList);
    renderDeadlineListElement(listLater, laterList);

    // Toggle sub-groups inside Upcoming based on content
    toggleGroupVisibility('group-week', weekList.length > 0);
    toggleGroupVisibility('group-next-week', nextWeekList.length > 0);
    toggleGroupVisibility('group-later', laterList.length > 0);

    const hasUpcoming = weekList.length > 0 || nextWeekList.length > 0 || laterList.length > 0;
    if (hasUpcoming) {
      listUpcomingEmpty.classList.add('hidden');
    } else {
      listUpcomingEmpty.classList.remove('hidden');
    }

    lucide.createIcons();
  }

  function toggleGroupVisibility(groupId, isVisible) {
    const el = document.getElementById(groupId);
    if (isVisible) {
      el.classList.remove('hidden');
    } else {
      el.classList.add('hidden');
    }
  }

  function getFilteredAndSortedDeadlines() {
    let result = [...deadlines];

    // Search filter
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(item => 
        item.title.toLowerCase().includes(q) || 
        (item.description && item.description.toLowerCase().includes(q))
      );
    }

    // Category filter
    if (selectedCategory !== 'all') {
      result = result.filter(item => item.category === selectedCategory);
    }

    // Priority filter
    if (selectedPriority !== 'all') {
      result = result.filter(item => item.priority === selectedPriority);
    }

    // Sorting
    result.sort((a, b) => {
      // Completed items always sorted at the very end
      if (a.completed !== b.completed) {
        return a.completed ? 1 : -1;
      }

      if (sortOrder === 'date-asc') {
        const dateA = new Date(`${a.dueDate}T${a.dueTime}`);
        const dateB = new Date(`${b.dueDate}T${b.dueTime}`);
        return dateA - dateB;
      } else if (sortOrder === 'date-desc') {
        const dateA = new Date(`${a.dueDate}T${a.dueTime}`);
        const dateB = new Date(`${b.dueDate}T${b.dueTime}`);
        return dateB - dateA;
      } else if (sortOrder === 'priority-desc') {
        const priorityWeight = { high: 3, medium: 2, low: 1 };
        const diff = priorityWeight[b.priority] - priorityWeight[a.priority];
        if (diff !== 0) return diff;
        // fallback to date asc if priorities are equal
        return new Date(`${a.dueDate}T${a.dueTime}`) - new Date(`${b.dueDate}T${b.dueTime}`);
      }
      return 0;
    });

    return result;
  }

  function renderDeadlineListElement(containerElement, itemList) {
    containerElement.innerHTML = '';
    
    itemList.forEach(item => {
      const itemEl = document.createElement('div');
      itemEl.className = `deadline-item ${item.completed ? 'completed' : ''}`;
      itemEl.dataset.id = item.id;

      // Event: click card body to inspect details (excluding clicks on checkbox)
      itemEl.addEventListener('click', (e) => {
        if (e.target.closest('.checkbox-wrapper') || e.target.type === 'checkbox') {
          return;
        }
        openDetailsModal(item.id);
      });

      const countdownInfo = getDeadlineTimeRemaining(item);
      let remainingText = '';
      let remainingClass = 'text-secondary';

      if (item.completed) {
        remainingText = 'Completed';
        remainingClass = 'text-teal';
      } else if (countdownInfo.overdue) {
        remainingText = 'Overdue';
        remainingClass = 'text-coral';
      } else if (countdownInfo.days === 0 && countdownInfo.hours < 24) {
        remainingText = `Due in ${countdownInfo.hours}h ${countdownInfo.minutes}m`;
        remainingClass = 'text-gold';
      } else {
        remainingText = `Due in ${countdownInfo.days} days`;
        remainingClass = 'text-secondary';
      }

      const priorityBadgeMarkup = item.completed 
        ? `<span class="badge completed">Done</span>`
        : `<span class="badge ${item.priority}">${item.priority}</span>`;

      itemEl.innerHTML = `
        <div class="deadline-item-left">
          <label class="checkbox-wrapper">
            <input type="checkbox" ${item.completed ? 'checked' : ''}>
            <span class="checkbox-custom"></span>
          </label>
          <div class="deadline-info-block">
            <div class="deadline-title-row">
              <span class="deadline-item-title">${escapeHtml(item.title)}</span>
              ${priorityBadgeMarkup}
            </div>
            <div class="subtitle">
              <span>${getCategoryEmoji(item.category)} ${item.category}</span>
              ${item.description ? `<span> • ${truncateString(escapeHtml(item.description), 50)}</span>` : ''}
            </div>
          </div>
        </div>
        <div class="deadline-item-right">
          <div class="deadline-date-info">
            <span class="deadline-due-in ${remainingClass}">${remainingText}</span>
            <span class="deadline-due-date">${formatDateStringBeautiful(item.dueDate)} • ${formatTimeString12Hr(item.dueTime)}</span>
          </div>
          <i data-lucide="chevron-right" class="text-muted"></i>
        </div>
      `;

      // Checkbox event listener
      const checkbox = itemEl.querySelector('input[type="checkbox"]');
      checkbox.addEventListener('change', () => {
        toggleComplete(item.id);
      });

      containerElement.appendChild(itemEl);
    });
  }

  // --- CALENDAR RENDERER ---
  function renderCalendar() {
    const year = calendarCurrentDate.getFullYear();
    const month = calendarCurrentDate.getMonth();
    
    // Set Header Month Year
    const monthNames = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];
    calMonthYear.textContent = `${monthNames[month]} ${year}`;

    renderCalendarDays();
    
    // If a day was selected, update details list
    if (calendarSelectedDateStr) {
      renderCalendarDayDetails(calendarSelectedDateStr);
    }
  }

  function renderCalendarDays() {
    calendarDaysGrid.innerHTML = '';

    const year = calendarCurrentDate.getFullYear();
    const month = calendarCurrentDate.getMonth();
    
    // First day of current month
    const firstDay = new Date(year, month, 1);
    // Day of the week for first day (0 = Sunday, 1 = Monday...)
    const startDayOfWeek = firstDay.getDay();
    
    // Total days in current month
    const totalDays = new Date(year, month + 1, 0).getDate();
    
    // Days in previous month
    const prevMonthDays = new Date(year, month, 0).getDate();

    // 1. Render cells from previous month (grayed out)
    for (let i = startDayOfWeek - 1; i >= 0; i--) {
      const dayNum = prevMonthDays - i;
      const prevMonth = month === 0 ? 11 : month - 1;
      const prevYear = month === 0 ? year - 1 : year;
      const dateStr = formatDateKey(prevYear, prevMonth, dayNum);
      
      const dayCell = createCalendarDayCell(dayNum, dateStr, true);
      calendarDaysGrid.appendChild(dayCell);
    }

    // 2. Render cells of current month
    const todayStr = getTodayDateString();
    for (let dayNum = 1; dayNum <= totalDays; dayNum++) {
      const dateStr = formatDateKey(year, month, dayNum);
      const isToday = dateStr === todayStr;
      
      const dayCell = createCalendarDayCell(dayNum, dateStr, false, isToday);
      calendarDaysGrid.appendChild(dayCell);
    }

    // 3. Render cells of next month (fill remaining grid columns to complete the week rows)
    const totalRendered = startDayOfWeek + totalDays;
    const remainingCells = 42 - totalRendered; // Maintain standard 6-row calendar layout (7*6=42)
    
    for (let dayNum = 1; dayNum <= remainingCells; dayNum++) {
      const nextMonth = month === 11 ? 0 : month + 1;
      const nextYear = month === 11 ? year + 1 : year;
      const dateStr = formatDateKey(nextYear, nextMonth, dayNum);

      const dayCell = createCalendarDayCell(dayNum, dateStr, true);
      calendarDaysGrid.appendChild(dayCell);
    }
    
    lucide.createIcons();
  }

  function createCalendarDayCell(dayNum, dateStr, isDifferentMonth, isToday = false) {
    const dayCell = document.createElement('div');
    dayCell.className = 'calendar-day';
    if (isDifferentMonth) dayCell.classList.add('different-month');
    if (isToday) dayCell.classList.add('today');
    if (calendarSelectedDateStr === dateStr) dayCell.classList.add('selected');
    
    dayCell.dataset.date = dateStr;

    // Filter deadlines due on this day (ignoring category/priority filters for visual completeness in calendar)
    const dayDeadlines = deadlines.filter(item => item.dueDate === dateStr);

    dayCell.innerHTML = `
      <span class="day-number">${dayNum}</span>
      <div class="day-dots">
        ${dayDeadlines.map(item => {
          let dotClass = item.priority;
          if (item.completed) dotClass = 'completed';
          return `<span class="day-dot ${dotClass}" title="${escapeHtml(item.title)}"></span>`;
        }).join('')}
      </div>
    `;

    dayCell.addEventListener('click', () => {
      // Toggle selection styling
      document.querySelectorAll('.calendar-day').forEach(el => el.classList.remove('selected'));
      dayCell.classList.add('selected');
      
      calendarSelectedDateStr = dateStr;
      renderCalendarDayDetails(dateStr);
    });

    return dayCell;
  }

  function renderCalendarDayDetails(dateStr) {
    // Show details panel
    calendarDayDetailsPanel.classList.remove('hidden');
    selectedDayTitle.textContent = `Deadlines for ${formatDateStringBeautiful(dateStr)}`;

    // Filter active deadlines for this date
    const dayItems = deadlines.filter(item => item.dueDate === dateStr);
    
    if (dayItems.length === 0) {
      selectedDayList.innerHTML = `<div class="empty-state">No deadlines scheduled on this day.</div>`;
    } else {
      renderDeadlineListElement(selectedDayList, dayItems);
    }
    
    lucide.createIcons();
  }

  // --- TIME & DATE UTILS ---
  function getTodayDateString() {
    const now = new Date();
    return formatDateKey(now.getFullYear(), now.getMonth(), now.getDate());
  }

  function getOffsetDateString(daysOffset) {
    const d = new Date();
    d.setDate(d.getDate() + daysOffset);
    return formatDateKey(d.getFullYear(), d.getMonth(), d.getDate());
  }

  function formatDateKey(year, month, day) {
    const m = String(month + 1).padStart(2, '0');
    const d = String(day).padStart(2, '0');
    return `${year}-${m}-${d}`;
  }

  function getStartOfWeekDate() {
    const now = new Date();
    const day = now.getDay();
    const diff = now.getDate() - day + (day === 0 ? -6 : 1); // Adjust for Monday as start of week
    const start = new Date(now.setDate(diff));
    start.setHours(0,0,0,0);
    return start;
  }

  function formatDateStringBeautiful(dateStr) {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    
    // Create local Date object
    const dateObj = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
    
    const options = { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' };
    return dateObj.toLocaleDateString('en-US', options);
  }

  function formatTimeString12Hr(timeStr) {
    if (!timeStr) return '';
    const parts = timeStr.split(':');
    if (parts.length < 2) return timeStr;
    
    let hours = parseInt(parts[0]);
    const minutes = parts[1];
    const ampm = hours >= 12 ? 'PM' : 'AM';
    
    hours = hours % 12;
    hours = hours ? hours : 12; // 0 becomes 12
    
    return `${hours}:${minutes} ${ampm}`;
  }

  function updateHeaderDate() {
    const now = new Date();
    const options = { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' };
    currentDateDisplay.textContent = now.toLocaleDateString('en-US', options);
  }

  function getDeadlineTimeRemaining(item) {
    const now = new Date();
    const dueDateTime = new Date(`${item.dueDate}T${item.dueTime}`);
    const diffMs = dueDateTime - now;
    
    if (diffMs < 0) {
      const absDiff = Math.abs(diffMs);
      const totalSec = Math.floor(absDiff / 1000);
      const hrs = Math.floor(totalSec / 3600);
      const mins = Math.floor((totalSec % 3600) / 60);
      return {
        overdue: true,
        days: Math.floor(hrs / 24),
        hours: hrs,
        minutes: mins
      };
    }

    const totalSeconds = Math.floor(diffMs / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    
    return {
      overdue: false,
      days: Math.floor(hours / 24),
      hours: hours,
      minutes: minutes
    };
  }

  // --- HELPERS ---
  function getCategoryEmoji(cat) {
    switch (cat) {
      case 'Work': return '💼';
      case 'Personal': return '🏠';
      case 'Study': return '📚';
      case 'Finance': return '💳';
      default: return '🏷️';
    }
  }

  function truncateString(str, num) {
    if (str.length <= num) return str;
    return str.slice(0, num) + '...';
  }

  function escapeHtml(unsafe) {
    return unsafe
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  // --- FIRE UP APP ---
  init();
});
