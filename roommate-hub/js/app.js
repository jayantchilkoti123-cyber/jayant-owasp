import { state, sound } from './state.js';
import { dbService } from './supabase-client.js';

// DOM Selectors
const elements = {
  // Navigation & Header
  headerPodiumBtn: document.getElementById('headerPodiumBtn'),
  headerShopBtn: document.getElementById('headerShopBtn'),
  headerProfileBtn: document.getElementById('headerProfileBtn'),
  headerUserAvatar: document.getElementById('headerUserAvatar'),
  headerUserName: document.getElementById('headerUserName'),

  tabBtns: document.querySelectorAll('.tab-btn'),
  tabContents: document.querySelectorAll('.tab-content'),
  statusBadge: document.getElementById('supabaseStatusBadge'),
  statusText: document.getElementById('statusText'),

  // Views
  choresTab: document.getElementById('choresTab'),
  expensesTab: document.getElementById('expensesTab'),
  leaderboardTab: document.getElementById('leaderboardTab'),
  shopTab: document.getElementById('shopTab'),

  // Stats Bar
  statTotalChores: document.getElementById('statTotalChores'),
  statPendingChores: document.getElementById('statPendingChores'),
  statTotalExpenses: document.getElementById('statTotalExpenses'),
  statPerPerson: document.getElementById('statPerPerson'),

  // Chores Tab
  choresList: document.getElementById('choresList'),
  choreSearch: document.getElementById('choreSearch'),
  choreStatusFilter: document.getElementById('choreStatusFilter'),
  choreAssigneeFilter: document.getElementById('choreAssigneeFilter'),
  addChoreBtn: document.getElementById('addChoreBtn'),

  // Expenses Tab
  expensesList: document.getElementById('expensesList'),
  expenseCategoryFilter: document.getElementById('expenseCategoryFilter'),
  expensePaidByFilter: document.getElementById('expensePaidByFilter'),
  addExpenseBtn: document.getElementById('addExpenseBtn'),

  // Leaderboard View
  podiumContainer: document.getElementById('podiumContainer'),
  leaderboardList: document.getElementById('leaderboardList'),

  // Shop View
  rewardsGrid: document.getElementById('rewardsGrid'),
  proposedGrid: document.getElementById('proposedGrid'),
  proposedBox: document.getElementById('proposedBox'),
  activePerksList: document.getElementById('activePerksList'),
  addRewardBtn: document.getElementById('addRewardBtn'),

  // Modals
  modalOverlay: document.getElementById('modalOverlay'),
  
  // Profile & Settings Modal
  profileSettingsModal: document.getElementById('profileSettingsModal'),
  settingsSubtabBtns: document.querySelectorAll('.settings-subtab-btn'),
  settingsTabContents: document.querySelectorAll('.settings-tab-pane'),
  
  // My Profile Form
  myProfileForm: document.getElementById('myProfileForm'),
  profileUserSwitcher: document.getElementById('profileUserSwitcher'),
  profileNameInput: document.getElementById('profileNameInput'),
  profilePhotoFile: document.getElementById('profilePhotoFile'),
  profilePhotoUrl: document.getElementById('profilePhotoUrl'),
  profileAvatarPreview: document.getElementById('profileAvatarPreview'),
  profilePointsBadge: document.getElementById('profilePointsBadge'),

  // Preferences Form
  darkModeToggle: document.getElementById('darkModeToggle'),
  soundToggle: document.getElementById('soundToggle'),
  currencySelect: document.getElementById('currencySelect'),
  vaultForm: document.getElementById('vaultForm'),
  wifiNameInput: document.getElementById('wifiNameInput'),
  wifiPassInput: document.getElementById('wifiPassInput'),
  gateCodeInput: document.getElementById('gateCodeInput'),
  landlordContactInput: document.getElementById('landlordContactInput'),

  // Database Tab Form
  supabaseForm: document.getElementById('supabaseForm'),
  supabaseUrlInput: document.getElementById('supabaseUrlInput'),
  supabaseKeyInput: document.getElementById('supabaseKeyInput'),
  copySqlBtn: document.getElementById('copySqlBtn'),
  resetDataBtn: document.getElementById('resetDataBtn'),

  // Other Modals
  choreModal: document.getElementById('choreModal'),
  choreForm: document.getElementById('choreForm'),
  choreAssigneeSelect: document.getElementById('choreAssigneeSelect'),

  gradeModal: document.getElementById('gradeModal'),
  gradeForm: document.getElementById('gradeForm'),
  gradeChoreTitle: document.getElementById('gradeChoreTitle'),
  gradeChoreAssignee: document.getElementById('gradeChoreAssignee'),
  gradeReviewerSelect: document.getElementById('gradeReviewerSelect'),

  expenseModal: document.getElementById('expenseModal'),
  expenseForm: document.getElementById('expenseForm'),
  expensePaidBySelect: document.getElementById('expensePaidBySelect'),
  splitWithContainer: document.getElementById('splitWithContainer'),

  proposeModal: document.getElementById('proposeModal'),
  proposeForm: document.getElementById('proposeForm'),
  proposeProposerSelect: document.getElementById('proposeProposerSelect'),

  voteModal: document.getElementById('voteModal'),
  voteForm: document.getElementById('voteForm'),
  voteTitle: document.getElementById('voteTitle'),
  voteCost: document.getElementById('voteCost'),
  voterSelect: document.getElementById('voterSelect'),

  redeemModal: document.getElementById('redeemModal'),
  redeemForm: document.getElementById('redeemForm'),
  redeemTitle: document.getElementById('redeemTitle'),
  redeemCost: document.getElementById('redeemCost'),
  redeemBuyerSelect: document.getElementById('redeemBuyerSelect'),
  redeemTargetSelect: document.getElementById('redeemTargetSelect'),

  toastContainer: document.getElementById('toastContainer')
};

let activeGradingChoreId = null;
let activeRedeemingReward = null;
let activeVotingProposalId = null;
let selectedRating = 5;

// --- TOAST NOTIFICATIONS ---
function showToast(message, type = 'default') {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <span>${type === 'success' ? '✓' : type === 'error' ? '✕' : 'ℹ'}</span>
    <span>${message}</span>
  `;
  elements.toastContainer.appendChild(toast);

  setTimeout(() => toast.classList.add('show'), 10);
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 250);
  }, 3200);
}

// --- MODAL HELPERS ---
function openModal(modalEl) {
  document.querySelectorAll('.modal-card').forEach(m => m.style.display = 'none');
  modalEl.style.display = 'block';
  elements.modalOverlay.classList.add('active');
}

function closeModal() {
  elements.modalOverlay.classList.remove('active');
}

// --- AVATAR HELPER ---
function renderAvatar(roommate, customStyle = '') {
  if (!roommate) {
    return `<div class="avatar-fallback" style="background:#94a3b8; ${customStyle}">?</div>`;
  }
  if (roommate.avatar_url && roommate.avatar_url.trim() !== '') {
    return `<img src="${escapeHtml(roommate.avatar_url)}" alt="${escapeHtml(roommate.name)}" class="avatar-img" style="${customStyle}" onerror="this.outerHTML='<div class=\\'avatar-fallback\\' style=\\'background:${roommate.color || '#4f46e5'}; ${customStyle}\\'>${escapeHtml(roommate.name.charAt(0))}</div>'">`;
  }
  const initial = roommate.name ? roommate.name.charAt(0).toUpperCase() : '?';
  return `<div class="avatar-fallback" style="background:${roommate.color || '#4f46e5'}; ${customStyle}">${initial}</div>`;
}

function getRoommateById(id) {
  return state.roommates.find(r => r.id === id) || { name: 'Unassigned', color: '#94a3b8', avatar_url: '' };
}

// --- HEADER PROFILE BUTTON ---
function renderHeaderProfile() {
  const currentUser = state.getCurrentUser();
  if (!currentUser) return;

  elements.headerUserAvatar.innerHTML = renderAvatar(currentUser, 'width:22px; height:22px; font-size:10px;');
  elements.headerUserName.textContent = currentUser.name;
}

// --- STATS OVERVIEW ---
function renderStats() {
  const stats = state.getStats();
  elements.statTotalChores.textContent = stats.totalChores;
  elements.statPendingChores.textContent = stats.pendingChores;
  elements.statTotalExpenses.textContent = state.formatMoney(stats.totalSpent);
  elements.statPerPerson.textContent = state.formatMoney(stats.averagePerPerson);

  const choreBadge = document.getElementById('tabChoreCount');
  const expenseBadge = document.getElementById('tabExpenseCount');
  if (choreBadge) choreBadge.textContent = stats.pendingChores;
  if (expenseBadge) expenseBadge.textContent = state.expenses.length;
}

// --- CHORES RENDER ---
function renderChores() {
  const { choreSearch, choreStatus, choreAssignee } = state.filters;
  const filtered = state.chores.filter(c => {
    const matchesSearch = !choreSearch || 
      c.title.toLowerCase().includes(choreSearch.toLowerCase()) || 
      (c.description && c.description.toLowerCase().includes(choreSearch.toLowerCase()));
    const matchesStatus = choreStatus === 'all' || c.status === choreStatus;
    const matchesAssignee = choreAssignee === 'all' || c.assigned_to === choreAssignee;
    return matchesSearch && matchesStatus && matchesAssignee;
  });

  if (filtered.length === 0) {
    elements.choresList.innerHTML = `
      <div class="empty-state">
        <h4 class="empty-title">No tasks found</h4>
        <p class="empty-desc">All tasks are completed or none match your filter.</p>
        <button class="btn btn-primary btn-sm" id="emptyAddChoreBtn">+ Add First Task</button>
      </div>
    `;
    const btn = document.getElementById('emptyAddChoreBtn');
    if (btn) btn.addEventListener('click', () => openAddChoreModal());
    return;
  }

  elements.choresList.innerHTML = filtered.map(c => {
    const roommate = getRoommateById(c.assigned_to);
    const isCompleted = c.status === 'completed';
    const isHigh = c.priority === 'high';
    const isMed = c.priority === 'medium';
    const isGrocery = c.chore_type === 'grocery' && Array.isArray(c.grocery_items) && c.grocery_items.length > 0;

    const groceryHtml = isGrocery ? `
      <div class="grocery-box">
        <div class="grocery-label">Shopping List</div>
        <ul class="grocery-items-list">
          ${c.grocery_items.map(item => `
            <li class="grocery-item-row ${item.checked ? 'checked' : ''}" data-item-id="${item.id}" data-action="toggle-grocery-item">
              <span class="grocery-item-check">${item.checked ? '✓' : ''}</span>
              <span class="grocery-item-text">${escapeHtml(item.text)}</span>
            </li>
          `).join('')}
        </ul>
      </div>
    ` : '';

    return `
      <div class="task-card ${isCompleted ? 'completed' : ''}" data-id="${c.id}">
        <div class="task-main">
          <div class="checkbox-custom ${isCompleted ? 'checked' : ''}" data-action="toggle-status" title="Toggle status">
            ${isCompleted ? '✓' : ''}
          </div>
          <div class="task-info">
            <div class="task-title-row">
              <span class="task-title">${escapeHtml(c.title)}</span>
              ${isGrocery ? '<span class="badge badge-grocery">Grocery Run</span>' : ''}
              <span class="badge ${isHigh ? 'badge-priority-high' : isMed ? 'badge-priority-medium' : 'badge-priority-low'}">
                ${c.priority}
              </span>
              <span class="badge badge-status status-${c.status}">
                ${c.status.replace('_', ' ')}
              </span>
              ${c.avg_rating > 0 ? `<span style="font-size:12px; font-weight:700; color:#f59e0b;">★ ${c.avg_rating}</span>` : ''}
            </div>
            ${c.description ? `<div class="task-desc">${escapeHtml(c.description)}</div>` : ''}
            ${groceryHtml}
            <div class="task-meta">
              <span class="roommate-pill">
                ${renderAvatar(roommate, 'width:18px; height:18px; font-size:10px;')}
                <span>${escapeHtml(roommate.name)}</span>
              </span>
              ${c.due_date ? `<span>Due: ${c.due_date}</span>` : ''}
              <span>${c.frequency || 'one-off'}</span>
            </div>
          </div>
        </div>
        <div class="task-actions" style="display:flex; align-items:center; gap:6px;">
          ${isCompleted ? `
            <button class="btn btn-secondary btn-sm" data-action="grade-chore" style="color:var(--primary);">
              ★ Grade Task
            </button>
          ` : ''}
          <button class="btn-icon btn-danger btn-sm" data-action="delete-chore" title="Delete Task">
            ✕
          </button>
        </div>
      </div>
    `;
  }).join('');
}

// --- EXPENSES RENDER ---
function renderExpenses() {
  const { expenseCategory, expensePaidBy } = state.filters;
  const filtered = state.expenses.filter(e => {
    const matchesCat = expenseCategory === 'all' || e.category === expenseCategory;
    const matchesPayer = expensePaidBy === 'all' || e.paid_by === expensePaidBy;
    return matchesCat && matchesPayer;
  });

  if (filtered.length === 0) {
    elements.expensesList.innerHTML = `
      <div class="empty-state">
        <h4 class="empty-title">No expenses recorded</h4>
        <p class="empty-desc">Log shared groceries, utilities, and household bills.</p>
        <button class="btn btn-primary btn-sm" id="emptyAddExpenseBtn">+ Log Expense</button>
      </div>
    `;
    const btn = document.getElementById('emptyAddExpenseBtn');
    if (btn) btn.addEventListener('click', () => openAddExpenseModal());
    return;
  }

  elements.expensesList.innerHTML = filtered.map(e => {
    const payer = getRoommateById(e.paid_by);
    const amountVal = parseFloat(e.amount) || 0;
    const splitCount = Array.isArray(e.split_with) && e.split_with.length > 0 ? e.split_with.length : state.roommates.length;
    const shareAmount = amountVal / (splitCount || 1);
    const isSettled = Boolean(e.settled);
    const currentUser = state.getCurrentUser();
    const isPayer = currentUser && e.paid_by === currentUser.id;

    return `
      <div class="expense-card ${isSettled ? 'settled' : ''}" data-id="${e.id}">
        <div class="expense-main">
          <div class="checkbox-custom ${isSettled ? 'checked' : ''}" data-action="toggle-settled"
               title="${isPayer ? (isSettled ? 'Mark unsettled' : 'Mark as settled') : 'Only the payer can mark this settled'}"
               style="${!isPayer ? 'opacity:0.35; cursor:not-allowed;' : 'cursor:pointer;'}">
            ${isSettled ? '✓' : ''}
          </div>
          <div class="expense-details">
            <div class="expense-title ${isSettled ? 'settled-title' : ''}">${escapeHtml(e.title)}</div>
            <div class="expense-meta">
              <span class="roommate-pill">
                ${renderAvatar(payer, 'width:18px; height:18px; font-size:10px;')}
                <span>Paid by <strong>${escapeHtml(payer.name)}</strong></span>
              </span>
              <span>Date: ${e.date || 'Today'}</span>
              <span>•</span>
              <span class="badge status-pending">${e.category}</span>
              ${e.notes ? `<span>• <em>${escapeHtml(e.notes)}</em></span>` : ''}
            </div>
          </div>
        </div>
        <div class="expense-amount-box">
          <div class="expense-amount">${state.formatMoney(amountVal)}</div>
          <div class="expense-split-tag">Split by ${splitCount} (${state.formatMoney(shareAmount)}/person)</div>
          ${isSettled ? '<div style="font-size:11px; font-weight:700; color:var(--success); margin-top:2px;">Settled</div>' : ''}
        </div>
        <div class="expense-actions">
          ${isPayer ? `
            <button class="btn-icon btn-danger btn-sm" data-action="delete-expense" title="Delete Expense">
              ✕
            </button>
          ` : '<div style="width:28px;"></div>'}
        </div>
      </div>
    `;
  }).join('');
}



// --- ACTUAL VISUAL PODIUM RENDER ---
function renderLeaderboard() {
  const sorted = [...state.roommates].sort((a, b) => (b.points || 0) - (a.points || 0));

  const first = sorted[0] || null;
  const second = sorted[1] || null;
  const third = sorted[2] || null;

  elements.podiumContainer.innerHTML = `
    <!-- Rank 2: Left -->
    <div class="podium-column">
      ${second ? `
        <div class="podium-avatar-wrap">
          ${renderAvatar(second, 'width:60px; height:60px; font-size:20px; border:3px solid var(--silver); box-shadow:var(--shadow-md);')}
        </div>
        <div class="podium-name">${escapeHtml(second.name)}</div>
        <div class="podium-score">${second.points || 0} Stars</div>
      ` : '<div style="height:90px;"></div>'}
      <div class="podium-step rank-2"></div>
    </div>

    <!-- Rank 1: Center (Elevated) -->
    <div class="podium-column">
      ${first ? `
        <div class="podium-avatar-wrap">
          <span class="podium-crown">👑</span>
          ${renderAvatar(first, 'width:76px; height:76px; font-size:26px; border:4px solid var(--gold); box-shadow:var(--shadow-lg);')}
        </div>
        <div class="podium-name" style="font-size:16px;">${escapeHtml(first.name)}</div>
        <div class="podium-score" style="background:#fef9c3; color:#854d0e;">${first.points || 0} Stars</div>
      ` : '<div style="height:110px;"></div>'}
      <div class="podium-step rank-1"></div>
    </div>

    <!-- Rank 3: Right -->
    <div class="podium-column">
      ${third ? `
        <div class="podium-avatar-wrap">
          ${renderAvatar(third, 'width:54px; height:54px; font-size:18px; border:3px solid var(--bronze); box-shadow:var(--shadow-md);')}
        </div>
        <div class="podium-name">${escapeHtml(third.name)}</div>
        <div class="podium-score">${third.points || 0} Stars</div>
      ` : '<div style="height:80px;"></div>'}
      <div class="podium-step rank-3"></div>
    </div>
  `;

  elements.leaderboardList.innerHTML = sorted.map((rm, idx) => `
    <div class="leaderboard-row">
      <div style="display: flex; align-items: center; gap: 12px;">
        <span class="rank-index">#${idx + 1}</span>
        ${renderAvatar(rm, 'width:32px; height:32px; font-size:13px;')}
        <div>
          <span style="font-weight: 700; font-size: 14px;">${escapeHtml(rm.name)}</span>
          <span style="font-size: 12px; color: var(--text-muted); margin-left: 6px;">Spendable Points: ${rm.points_balance || 0} pts</span>
        </div>
      </div>
      <div style="font-size: 14px; font-weight: 700; color: var(--primary);">
        ${rm.points || 0} Total Stars
      </div>
    </div>
  `).join('');
}

// --- DORM SHOP RENDER ---
function renderShop() {
  const sortedRewards = [...state.rewards].sort((a, b) => (a.cost || 0) - (b.cost || 0));

  elements.rewardsGrid.innerHTML = sortedRewards.map(reward => {
    const isFlame = reward.is_flame || reward.cost >= 150;

    return `
      <div class="reward-card ${isFlame ? 'flame-perk' : ''}" data-id="${reward.id}">
        <div>
          ${isFlame ? `<div class="flame-tag">🔥 ULTIMATE PERK</div>` : ''}
          <div class="reward-title">${escapeHtml(reward.title)}</div>
          <div class="reward-desc">${escapeHtml(reward.description)}</div>
        </div>
        <div class="reward-footer">
          <span class="reward-cost">${reward.cost} Points</span>
          <button class="btn btn-primary btn-sm" data-action="buy-reward" data-id="${reward.id}">
            Redeem Perk
          </button>
        </div>
      </div>
    `;
  }).join('');

  if (state.proposedRewards.length === 0) {
    elements.proposedBox.style.display = 'none';
  } else {
    elements.proposedBox.style.display = 'block';
    const totalRoommates = state.roommates.length || 1;

    elements.proposedGrid.innerHTML = state.proposedRewards.map(prop => {
      const proposer = getRoommateById(prop.suggested_by);
      const approvals = Array.isArray(prop.approvals) ? prop.approvals : [];
      const count = approvals.length;
      const pct = Math.min(100, Math.round((count / totalRoommates) * 100));

      return `
        <div class="proposed-card" data-id="${prop.id}">
          <div>
            <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:4px;">
              <div style="font-weight:700; font-size:14px; color:var(--text-primary);">${escapeHtml(prop.title)}</div>
              <span class="reward-cost" style="font-size:11px; padding:2px 6px;">${prop.cost} pts</span>
            </div>
            <div style="font-size:12px; color:var(--text-secondary); margin-bottom:8px;">${escapeHtml(prop.description)}</div>
            
            <div style="font-size:11px; color:var(--text-muted);">
              Proposed by <strong>${escapeHtml(proposer.name)}</strong> • Needs ${totalRoommates} approvals
            </div>
            <div class="vote-progress-bar">
              <div class="vote-progress-fill" style="width: ${pct}%;"></div>
            </div>
          </div>

          <div style="display:flex; align-items:center; justify-content:space-between; padding-top:6px; border-top:1px solid var(--border-color);">
            <div class="voters-row">
              ${approvals.map(id => {
                const r = getRoommateById(id);
                return renderAvatar(r, 'width:18px; height:18px; font-size:9px;');
              }).join('')}
              <span style="font-size:11px; font-weight:600; color:var(--text-secondary); margin-left:4px;">
                ${count}/${totalRoommates} Approved
              </span>
            </div>
            <button class="btn btn-secondary btn-sm" data-action="vote-perk" data-id="${prop.id}">
              👍 Vote Approve
            </button>
          </div>
        </div>
      `;
    }).join('');
  }

  if (state.redemptions.length === 0) {
    elements.activePerksList.innerHTML = `
      <div class="empty-state" style="padding: 24px;">
        <h4 class="empty-title">No perks claimed yet</h4>
        <p class="empty-desc">Earn points by completing chores on time and redeem them in the shop above.</p>
      </div>
    `;
  } else {
    elements.activePerksList.innerHTML = state.redemptions.map(rd => {
      const redeemer = getRoommateById(rd.redeemed_by);
      const target = rd.target_roommate ? getRoommateById(rd.target_roommate) : null;
      const isClaimed = rd.status === 'claimed';

      return `
        <div class="task-card ${isClaimed ? 'completed' : ''}" style="align-items: center;">
          <div style="display:flex; align-items:center; gap:12px; flex:1;">
            ${renderAvatar(redeemer, 'width:30px; height:30px; font-size:12px;')}
            <div>
              <div style="font-weight:700; font-size:14px;">
                ${escapeHtml(rd.reward_title)} 
                <span class="badge ${isClaimed ? 'status-completed' : 'status-in_progress'}" style="margin-left:6px;">
                  ${rd.status}
                </span>
              </div>
              <div style="font-size:12px; color:var(--text-secondary);">
                Redeemed by <strong>${escapeHtml(redeemer.name)}</strong>
                ${target ? ` ➔ Target: <strong>${escapeHtml(target.name)}</strong>` : ''} 
                • ${rd.date}
              </div>
            </div>
          </div>
          <div>
            ${!isClaimed ? `
              <button class="btn btn-secondary btn-sm" data-action="claim-perk" data-id="${rd.id}">
                Mark Used
              </button>
            ` : `
              <span style="font-size:12px; color:var(--text-muted); font-style:italic;">Used</span>
            `}
          </div>
        </div>
      `;
    }).join('');
  }
}

// --- SWITCH ACTIVE VIEW ---
function switchView(viewId) {
  elements.tabContents.forEach(c => c.style.display = 'none');
  elements.tabBtns.forEach(b => b.classList.remove('active'));
  elements.headerPodiumBtn.classList.remove('active');
  elements.headerShopBtn.classList.remove('active');

  state.activeView = viewId;

  if (viewId === 'leaderboardTab') {
    elements.leaderboardTab.style.display = 'block';
    elements.headerPodiumBtn.classList.add('active');
    renderLeaderboard();
  } else if (viewId === 'shopTab') {
    elements.shopTab.style.display = 'block';
    elements.headerShopBtn.classList.add('active');
    renderShop();
  } else {
    const targetEl = document.getElementById(viewId);
    if (targetEl) targetEl.style.display = 'block';
    const tabBtn = document.querySelector(`.tab-btn[data-tab="${viewId}"]`);
    if (tabBtn) tabBtn.classList.add('active');

    if (viewId === 'choresTab') renderChores();
    if (viewId === 'expensesTab') renderExpenses();
  }
}

// --- POPULATE DROPDOWNS ---
function updateRoommateDropdowns() {
  const options = state.roommates.map(r => `<option value="${r.id}">${escapeHtml(r.name)}</option>`).join('');

  elements.choreAssigneeSelect.innerHTML = `<option value="">Unassigned</option>` + options;
  elements.expensePaidBySelect.innerHTML = options;
  elements.choreAssigneeFilter.innerHTML = `<option value="all">All Roommates</option>` + options;
  elements.expensePaidByFilter.innerHTML = `<option value="all">All Payers</option>` + options;

  elements.gradeReviewerSelect.innerHTML = options;
  elements.redeemBuyerSelect.innerHTML = options;
  elements.redeemTargetSelect.innerHTML = `<option value="">Any / General</option>` + options;
  elements.proposeProposerSelect.innerHTML = options;
  elements.voterSelect.innerHTML = options;
  elements.profileUserSwitcher.innerHTML = options;

  const current = state.getCurrentUser();
  if (current) {
    elements.profileUserSwitcher.value = current.id;
    elements.gradeReviewerSelect.value = current.id;
    elements.redeemBuyerSelect.value = current.id;
    elements.proposeProposerSelect.value = current.id;
    elements.voterSelect.value = current.id;
  }

  elements.splitWithContainer.innerHTML = state.roommates.map(r => `
    <label class="checkbox-row">
      <input type="checkbox" name="split_roommate" value="${r.id}" checked>
      ${renderAvatar(r, 'width:18px; height:18px; font-size:10px;')}
      <span>${escapeHtml(r.name)}</span>
    </label>
  `).join('');
}

// --- PROFILE & SETTINGS MODAL RENDER ---
function openProfileSettingsModal(initialTab = 'myProfilePane') {
  switchSettingsSubtab(initialTab);

  const currentUser = state.getCurrentUser();
  if (currentUser) {
    elements.profileNameInput.value = currentUser.name;
    elements.profilePhotoUrl.value = currentUser.avatar_url || '';
    elements.profileAvatarPreview.innerHTML = renderAvatar(currentUser, 'width:56px; height:56px; font-size:22px; border:2px solid var(--border-color);');
    elements.profilePointsBadge.textContent = `${currentUser.points || 0} Total Stars • ${currentUser.points_balance || 0} Spendable Points`;
  }

  // Preferences tab sync
  elements.darkModeToggle.checked = state.settings.theme === 'dark';
  elements.soundToggle.checked = state.settings.sound_enabled !== false;
  elements.currencySelect.value = state.settings.currency || 'INR';

  // Vault sync
  const vault = state.settings.flat_vault || {};
  elements.wifiNameInput.value = vault.wifi_name || '';
  elements.wifiPassInput.value = vault.wifi_pass || '';
  elements.gateCodeInput.value = vault.gate_code || '';
  elements.landlordContactInput.value = vault.landlord_contact || '';

  // Supabase keys sync
  const config = dbService.loadConfig();
  elements.supabaseUrlInput.value = config.url || '';
  elements.supabaseKeyInput.value = config.anonKey || '';

  openModal(elements.profileSettingsModal);
}

function switchSettingsSubtab(paneId) {
  elements.settingsSubtabBtns.forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-subtab') === paneId);
  });
  elements.settingsTabContents.forEach(pane => {
    pane.style.display = pane.id === paneId ? 'block' : 'none';
  });
}

// --- MODAL TRIGGERS ---
function openAddChoreModal() {
  elements.choreForm.reset();
  // Reset grocery builder
  const groceryBuilder = document.getElementById('groceryBuilder');
  const groceryItemsList = document.getElementById('groceryItemsList');
  const choreTypeInput = document.getElementById('choreTypeInput');
  if (groceryBuilder) groceryBuilder.style.display = 'none';
  if (groceryItemsList) groceryItemsList.innerHTML = '';
  if (choreTypeInput) choreTypeInput.value = 'task';
  document.querySelectorAll('.chore-type-btn').forEach(b => b.classList.remove('active'));
  const taskBtn = document.getElementById('choreTypeTask');
  if (taskBtn) taskBtn.classList.add('active');

  const dateInput = document.getElementById('choreDueDate');
  if (dateInput) dateInput.value = new Date(Date.now() + 86400000).toISOString().split('T')[0];
  openModal(elements.choreModal);
}

function openAddExpenseModal() {
  elements.expenseForm.reset();
  const dateInput = document.getElementById('expenseDate');
  if (dateInput) dateInput.value = new Date().toISOString().split('T')[0];
  updateRoommateDropdowns();
  openModal(elements.expenseModal);
}

function openGradeModal(choreId) {
  const chore = state.chores.find(c => c.id === choreId);
  if (!chore) return;
  activeGradingChoreId = choreId;
  const assignee = getRoommateById(chore.assigned_to);

  elements.gradeChoreTitle.textContent = chore.title;
  elements.gradeChoreAssignee.textContent = `Completed by: ${assignee.name}`;
  selectedRating = 5;
  updateStarButtons();
  document.getElementById('gradeFeedback').value = '';
  openModal(elements.gradeModal);
}

function updateStarButtons() {
  document.querySelectorAll('.star-btn').forEach(btn => {
    const val = parseInt(btn.getAttribute('data-val'));
    if (val <= selectedRating) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });
  document.getElementById('ratingScoreLabel').textContent = `${selectedRating} Stars (+${selectedRating} Points)`;
}

function openRedeemModal(rewardId) {
  const reward = state.rewards.find(r => r.id === rewardId);
  if (!reward) return;
  activeRedeemingReward = reward;
  elements.redeemTitle.textContent = reward.title;
  elements.redeemCost.textContent = `Price: ${reward.cost} Points`;
  openModal(elements.redeemModal);
}

function openVoteModal(proposalId) {
  const prop = state.proposedRewards.find(p => p.id === proposalId);
  if (!prop) return;
  activeVotingProposalId = proposalId;
  elements.voteTitle.textContent = prop.title;
  elements.voteCost.textContent = `Price: ${prop.cost} Points • ${prop.approvals.length}/${state.roommates.length} Approved`;
  openModal(elements.voteModal);
}

function updateSupabaseBadge() {
  if (dbService.isLive) {
    elements.statusBadge.classList.add('connected');
    elements.statusText.textContent = 'Supabase DB';
  } else {
    elements.statusBadge.classList.remove('connected');
    elements.statusText.textContent = 'Local Mode';
  }
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// --- EVENT LISTENERS ---
function setupEventListeners() {
  // Top Header Profile Button
  elements.headerProfileBtn.addEventListener('click', () => {
    openProfileSettingsModal('myProfilePane');
  });

  // Top Bar Feature Icons
  elements.headerPodiumBtn.addEventListener('click', () => {
    switchView('leaderboardTab');
  });

  elements.headerShopBtn.addEventListener('click', () => {
    switchView('shopTab');
  });

  // DB Badge click -> open settings modal DB tab
  elements.statusBadge.addEventListener('click', () => {
    openProfileSettingsModal('dbSettingsPane');
  });

  // Settings Subtab Switching
  elements.settingsSubtabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const paneId = btn.getAttribute('data-subtab');
      switchSettingsSubtab(paneId);
    });
  });

  // Active User Switcher in Profile Settings
  elements.profileUserSwitcher.addEventListener('change', async (e) => {
    await state.setCurrentUser(e.target.value);
    openProfileSettingsModal('myProfilePane');
    showToast(`Switched active profile to ${state.getCurrentUser()?.name}`, 'success');
  });

  // Edit My Profile Form
  elements.myProfileForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = elements.profileNameInput.value.trim();
    const color = elements.profileColorInput.value || '#4f46e5';
    let avatar_url = elements.profilePhotoUrl.value.trim();

    const file = elements.profilePhotoFile.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = async () => {
        avatar_url = reader.result;
        await state.updateMyProfile({ name, avatar_url });
        closeModal();
        showToast('Profile updated!', 'success');
      };
      reader.readAsDataURL(file);
      return;
    }

    if (!name) return;
    await state.updateMyProfile({ name, avatar_url });
    closeModal();
    showToast('Profile updated!', 'success');
  });

  // Preferences: Dark Mode Toggle
  elements.darkModeToggle.addEventListener('change', async (e) => {
    const isDark = e.target.checked;
    await state.toggleTheme(isDark ? 'dark' : 'light');
    showToast(`Switched to ${isDark ? 'Dark' : 'Light'} Mode`, 'default');
  });

  // Preferences: Sound Toggle
  elements.soundToggle.addEventListener('change', async (e) => {
    await state.setSoundEnabled(e.target.checked);
    if (e.target.checked) sound.play('click');
    showToast(`Sound FX ${e.target.checked ? 'Enabled' : 'Muted'}`, 'default');
  });

  // Preferences: Currency Select
  elements.currencySelect.addEventListener('change', async (e) => {
    await state.setCurrency(e.target.value);
    showToast(`Currency set to ${e.target.value}`, 'success');
  });

  // Preferences: Flat Vault Form
  elements.vaultForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    await state.updateVault({
      wifi_name: elements.wifiNameInput.value.trim(),
      wifi_pass: elements.wifiPassInput.value.trim(),
      gate_code: elements.gateCodeInput.value.trim(),
      landlord_contact: elements.landlordContactInput.value.trim()
    });
    showToast('Flat Vault details saved!', 'success');
  });

  // Database Tab: Supabase Form
  elements.supabaseForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const url = elements.supabaseUrlInput.value.trim();
    const key = elements.supabaseKeyInput.value.trim();

    const connectBtn = document.getElementById('saveSupabaseBtn');
    connectBtn.disabled = true;
    connectBtn.textContent = 'Connecting...';

    const res = await dbService.connect(url, key);
    connectBtn.disabled = false;
    connectBtn.textContent = 'Save & Connect';

    if (res.success) {
      await state.refreshData();
      updateSupabaseBadge();
      closeModal();
      showToast('Connected to Supabase DB!', 'success');
    } else {
      updateSupabaseBadge();
      showToast(res.message, 'error');
    }
  });

  // Reset Data to Defaults
  elements.resetDataBtn.addEventListener('click', async () => {
    if (confirm('Reset all chores, expenses, points and shop back to default seed data?')) {
      await state.resetData();
      closeModal();
      showToast('Reset data to initial state!', 'default');
    }
  });

  // Main Nav Tab switching
  elements.tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-tab');
      switchView(targetId);
    });
  });

  // Modal Closers
  document.querySelectorAll('[data-close-modal]').forEach(btn => {
    btn.addEventListener('click', closeModal);
  });
  elements.modalOverlay.addEventListener('click', (e) => {
    if (e.target === elements.modalOverlay) closeModal();
  });

  // Add Action buttons
  elements.addChoreBtn.addEventListener('click', openAddChoreModal);
  elements.addExpenseBtn.addEventListener('click', openAddExpenseModal);
  elements.addRewardBtn.addEventListener('click', () => {
    elements.proposeForm.reset();
    openModal(elements.proposeModal);
  });

  // Star Rating Click
  document.querySelectorAll('.star-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      selectedRating = parseInt(btn.getAttribute('data-val'));
      updateStarButtons();
    });
  });

  // Filters
  elements.choreSearch.addEventListener('input', (e) => {
    state.filters.choreSearch = e.target.value;
    renderChores();
  });
  elements.choreStatusFilter.addEventListener('change', (e) => {
    state.filters.choreStatus = e.target.value;
    renderChores();
  });
  elements.choreAssigneeFilter.addEventListener('change', (e) => {
    state.filters.choreAssignee = e.target.value;
    renderChores();
  });
  elements.expenseCategoryFilter.addEventListener('change', (e) => {
    state.filters.expenseCategory = e.target.value;
    renderExpenses();
  });
  elements.expensePaidByFilter.addEventListener('change', (e) => {
    state.filters.expensePaidBy = e.target.value;
    renderExpenses();
  });

  // Chores Delegation (Toggle, Grade, Delete, Grocery Toggle)
  elements.choresList.addEventListener('click', async (e) => {
    const card = e.target.closest('.task-card');
    if (!card) return;
    const id = card.getAttribute('data-id');
    const chore = state.chores.find(c => c.id === id);
    const currentUser = state.getCurrentUser();
    const isOwner = chore && currentUser && chore.assigned_to === currentUser.id;

    if (e.target.closest('[data-action="toggle-status"]')) {
      if (!isOwner) {
        showToast('You can only update your own chores', 'error');
        return;
      }
      await state.toggleChoreStatus(id);
      showToast('Task updated', 'success');
    } else if (e.target.closest('[data-action="grade-chore"]')) {
      openGradeModal(id);
    } else if (e.target.closest('[data-action="delete-chore"]')) {
      if (confirm('Delete this task?')) {
        await state.deleteChore(id);
        showToast('Task removed', 'default');
      }
    } else if (e.target.closest('[data-action="toggle-grocery-item"]')) {
      if (!isOwner) {
        showToast('Only the assignee can check off grocery items', 'error');
        return;
      }
      const itemRow = e.target.closest('[data-action="toggle-grocery-item"]');
      const itemId = itemRow.getAttribute('data-item-id');
      await state.toggleGroceryItem(id, itemId);
    }
  });

  // Expenses Delegation (Settle tick + Delete — payer only)
  elements.expensesList.addEventListener('click', async (e) => {
    const card = e.target.closest('.expense-card');
    if (!card) return;
    const id = card.getAttribute('data-id');
    const expense = state.expenses.find(ex => ex.id === id);
    const currentUser = state.getCurrentUser();
    const isPayer = expense && currentUser && expense.paid_by === currentUser.id;

    if (e.target.closest('[data-action="toggle-settled"]')) {
      if (!isPayer) {
        showToast('Only the person who paid can mark this settled', 'error');
        return;
      }
      await state.toggleExpenseSettled(id);
      showToast(expense.settled ? 'Marked unsettled' : 'Marked as settled!', 'success');
    } else if (e.target.closest('[data-action="delete-expense"]')) {
      if (!isPayer) {
        showToast('Only the person who paid can delete this expense', 'error');
        return;
      }
      if (confirm('Delete this expense?')) {
        await state.deleteExpense(id);
        showToast('Expense deleted', 'default');
      }
    }
  });

  // Grocery Item Builder — type toggle
  document.querySelectorAll('.chore-type-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const type = btn.getAttribute('data-type');
      document.querySelectorAll('.chore-type-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('choreTypeInput').value = type;
      const groceryBuilder = document.getElementById('groceryBuilder');
      if (groceryBuilder) groceryBuilder.style.display = type === 'grocery' ? 'block' : 'none';
    });
  });

  // Grocery Item Builder — add item
  document.getElementById('addGroceryItemBtn')?.addEventListener('click', () => {
    const input = document.getElementById('groceryItemInput');
    const text = input.value.trim();
    if (!text) return;
    const list = document.getElementById('groceryItemsList');
    const id = 'g-' + Date.now();
    const li = document.createElement('div');
    li.className = 'grocery-modal-item';
    li.dataset.id = id;
    li.innerHTML = `<span>${escapeHtml(text)}</span><button type="button" class="btn-icon btn-danger btn-sm" style="padding:2px 6px;">✕</button>`;
    li.querySelector('button').addEventListener('click', () => li.remove());
    list.appendChild(li);
    input.value = '';
    input.focus();
  });

  document.getElementById('groceryItemInput')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      document.getElementById('addGroceryItemBtn')?.click();
    }
  });

  // Shop Delegation (Redeem)
  elements.rewardsGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action="buy-reward"]');
    if (!btn) return;
    const rewardId = btn.getAttribute('data-id');
    openRedeemModal(rewardId);
  });

  // Proposed Perks Delegation (Vote)
  elements.proposedGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action="vote-perk"]');
    if (!btn) return;
    const propId = btn.getAttribute('data-id');
    openVoteModal(propId);
  });

  // Claim Active Perk Delegation
  elements.activePerksList.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-action="claim-perk"]');
    if (!btn) return;
    const redemptionId = btn.getAttribute('data-id');
    await state.togglePerkStatus(redemptionId, 'claimed');
    showToast('Perk marked as used!', 'success');
  });

  // Grade Form Submit
  elements.gradeForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!activeGradingChoreId) return;

    const reviewerId = elements.gradeReviewerSelect.value;
    const feedback = document.getElementById('gradeFeedback').value.trim();

    await state.submitReview(activeGradingChoreId, reviewerId, selectedRating, feedback);
    closeModal();
    showToast(`Graded! Awarded ${selectedRating} points.`, 'success');
  });

  // Add Chore Form Submit
  elements.choreForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = document.getElementById('choreTitle').value.trim();
    const description = document.getElementById('choreDesc').value.trim();
    const assigned_to = elements.choreAssigneeSelect.value || null;
    const priority = document.getElementById('chorePriority').value;
    const frequency = document.getElementById('choreFrequency').value;
    const due_date = document.getElementById('choreDueDate').value || null;
    const chore_type = document.getElementById('choreTypeInput')?.value || 'task';

    // Collect grocery items if grocery run
    let grocery_items = [];
    if (chore_type === 'grocery') {
      const listItems = document.getElementById('groceryItemsList')?.querySelectorAll('.grocery-modal-item');
      listItems?.forEach(li => {
        grocery_items.push({
          id: li.dataset.id || ('g-' + Date.now() + Math.random()),
          text: li.querySelector('span')?.textContent || '',
          checked: false
        });
      });
    }

    if (!title) return;

    await state.addChore({ title, description, assigned_to, priority, frequency, due_date, chore_type, grocery_items });
    closeModal();
    showToast('Task added!', 'success');
  });

  // Add Expense Form Submit
  elements.expenseForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = document.getElementById('expenseTitle').value.trim();
    const amount = parseFloat(document.getElementById('expenseAmount').value);
    const category = document.getElementById('expenseCategory').value;
    const paid_by = elements.expensePaidBySelect.value;
    const date = document.getElementById('expenseDate').value;
    const notes = document.getElementById('expenseNotes').value.trim();

    const checkedSplit = Array.from(
      elements.splitWithContainer.querySelectorAll('input[name="split_roommate"]:checked')
    ).map(cb => cb.value);

    if (!title || isNaN(amount) || amount <= 0) {
      showToast('Enter a valid expense title and amount', 'error');
      return;
    }

    await state.addExpense({
      title,
      amount,
      category,
      paid_by,
      split_type: 'equal',
      split_with: checkedSplit.length > 0 ? checkedSplit : state.roommates.map(r => r.id),
      date,
      notes
    });

    closeModal();
    showToast('Expense recorded and split', 'success');
  });

  // Propose New Reward Form Submit
  elements.proposeForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = document.getElementById('proposeTitle').value.trim();
    const description = document.getElementById('proposeDesc').value.trim();
    const cost = parseInt(document.getElementById('proposeCost').value);
    const suggestedBy = elements.proposeProposerSelect.value;

    if (!title || !cost || !suggestedBy) return;

    await state.proposeReward(title, description, cost, suggestedBy);
    closeModal();
    showToast(`Perk proposal submitted! Needs all roommates to vote 👍`, 'success');
  });

  // Vote on Proposal Submit
  elements.voteForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!activeVotingProposalId) return;

    const voterId = elements.voterSelect.value;
    const res = await state.voteProposedReward(activeVotingProposalId, voterId);
    closeModal();

    if (res && res.promoted) {
      showToast(`🎉 Unanimously Approved! "${res.title}" is now in the shop!`, 'success');
    } else {
      showToast('Vote recorded! Waiting for remaining roommates.', 'success');
    }
  });

  // Redeem Reward Form Submit
  elements.redeemForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!activeRedeemingReward) return;

    const buyerId = elements.redeemBuyerSelect.value;
    const targetId = elements.redeemTargetSelect.value || null;

    try {
      await state.redeemPerk(buyerId, activeRedeemingReward, targetId);
      closeModal();
      showToast(`Redeemed "${activeRedeemingReward.title}"!`, 'success');
    } catch (err) {
      showToast(err.message || 'Not enough points', 'error');
    }
  });

  // Copy Supabase SQL
  elements.copySqlBtn.addEventListener('click', async () => {
    const sqlCode = document.getElementById('sqlSchemaText').textContent;
    try {
      await navigator.clipboard.writeText(sqlCode);
      showToast('SQL Schema copied to clipboard!', 'success');
    } catch {
      showToast('Copy text from schema box', 'default');
    }
  });
}

// --- INITIALIZE APP ---
async function startApp() {
  setupEventListeners();

  state.subscribe(() => {
    renderHeaderProfile();
    renderStats();
    renderChores();
    renderExpenses();
    renderLeaderboard();
    renderShop();
    updateRoommateDropdowns();
    updateSupabaseBadge();
  });

  await state.init();
  renderHeaderProfile();
  updateRoommateDropdowns();
  updateSupabaseBadge();
  renderStats();
  renderChores();
  renderExpenses();
  renderLeaderboard();
  renderShop();
}

document.addEventListener('DOMContentLoaded', startApp);
