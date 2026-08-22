import { dbService } from './supabase-client.js';

const CURRENCY_SYMBOLS = {
  INR: '₹',
  USD: '$',
  EUR: '€',
  GBP: '£',
  CAD: 'C$',
  AUD: 'A$'
};

// Web Audio API Micro-Sounds
class SoundFx {
  constructor() {
    this.ctx = null;
  }

  init() {
    if (!this.ctx && (window.AudioContext || window.webkitAudioContext)) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
  }

  play(type = 'click') {
    try {
      if (!state.settings.sound_enabled) return;
      this.init();
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      if (type === 'click') {
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.05);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.05);
        osc.start(now);
        osc.stop(now + 0.05);
      } else if (type === 'success') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.08);
        osc.frequency.setValueAtTime(783.99, now + 0.16);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
        osc.start(now);
        osc.stop(now + 0.3);
      } else if (type === 'flame') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.linearRampToValueAtTime(880, now + 0.25);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
        osc.start(now);
        osc.stop(now + 0.3);
      }
    } catch {
      // Ignore audio errors
    }
  }
}

export const sound = new SoundFx();

class AppState {
  constructor() {
    this.settings = {
      currency: 'INR',
      theme: 'light',
      current_user_id: '1',
      sound_enabled: true,
      flat_vault: {
        wifi_name: 'Flat 402 5GHz',
        wifi_pass: 'dormroommate2026',
        gate_code: '#4021',
        landlord_contact: '+91 98765 43210'
      }
    };
    this.roommates = [];
    this.chores = [];
    this.expenses = [];
    this.rewards = [];
    this.proposedRewards = [];
    this.redemptions = [];
    this.reviews = [];
    this.activeView = 'chores';
    this.filters = {
      choreSearch: '',
      choreStatus: 'all',
      choreAssignee: 'all',
      expenseCategory: 'all',
      expensePaidBy: 'all'
    };
    this.listeners = [];
  }

  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  notify(event, payload) {
    this.listeners.forEach(cb => cb(event, payload, this));
  }

  async init() {
    const config = dbService.loadConfig();
    if (config.url && config.anonKey) {
      await dbService.connect(config.url, config.anonKey);
    }
    await this.refreshData();
    this.applyTheme();
  }

  async refreshData() {
    try {
      const [settings, roommates, chores, expenses, rewards, proposedRewards, redemptions] = await Promise.all([
        dbService.getSettings(),
        dbService.getRoommates(),
        dbService.getChores(),
        dbService.getExpenses(),
        dbService.getRewards(),
        dbService.getProposedRewards(),
        dbService.getRedemptions()
      ]);
      
      this.settings = settings || this.settings;
      this.roommates = roommates || [];
      this.chores = chores || [];
      this.expenses = expenses || [];
      this.rewards = (rewards || []).sort((a, b) => (a.cost || 0) - (b.cost || 0));
      this.proposedRewards = proposedRewards || [];
      this.redemptions = redemptions || [];

      if (!this.getCurrentUser() && this.roommates.length > 0) {
        this.settings.current_user_id = this.roommates[0].id;
      }

      this.applyTheme();
      this.notify('DATA_LOADED');
    } catch (err) {
      console.error('Error refreshing state:', err);
    }
  }

  getCurrentUser() {
    return this.roommates.find(r => r.id === this.settings.current_user_id) || this.roommates[0] || null;
  }

  async setCurrentUser(userId) {
    this.settings.current_user_id = userId;
    await dbService.updateSettings(this.settings);
    this.notify('CURRENT_USER_CHANGED', userId);
  }

  applyTheme() {
    const theme = this.settings.theme || 'light';
    document.documentElement.setAttribute('data-theme', theme);
  }

  async toggleTheme(newTheme) {
    this.settings.theme = newTheme || (this.settings.theme === 'dark' ? 'light' : 'dark');
    this.applyTheme();
    await dbService.updateSettings(this.settings);
    this.notify('THEME_CHANGED', this.settings.theme);
  }

  async setSoundEnabled(enabled) {
    this.settings.sound_enabled = Boolean(enabled);
    await dbService.updateSettings(this.settings);
    this.notify('SOUND_CHANGED', this.settings.sound_enabled);
  }

  async updateVault(vaultData) {
    this.settings.flat_vault = { ...(this.settings.flat_vault || {}), ...vaultData };
    await dbService.updateSettings(this.settings);
    this.notify('VAULT_UPDATED', this.settings.flat_vault);
  }

  async updateMyProfile(updates) {
    const user = this.getCurrentUser();
    if (!user) return null;
    const updated = await dbService.updateRoommate(user.id, updates);
    await this.refreshData();
    this.notify('PROFILE_UPDATED', updated);
    return updated;
  }

  getCurrencySymbol() {
    return CURRENCY_SYMBOLS[this.settings.currency] || this.settings.currency;
  }

  formatMoney(amount) {
    const sym = this.getCurrencySymbol();
    const val = parseFloat(amount) || 0;
    const formatted = val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return `${sym}${formatted}`;
  }

  async setCurrency(currencyCode) {
    this.settings.currency = currencyCode;
    await dbService.updateSettings(this.settings);
    this.notify('CURRENCY_CHANGED', currencyCode);
  }

  getStats() {
    const totalChores = this.chores.length;
    const completedChores = this.chores.filter(c => c.status === 'completed').length;
    const pendingChores = totalChores - completedChores;
    
    const totalSpent = this.expenses.reduce((sum, e) => sum + (parseFloat(e.amount) || 0), 0);
    const roommateCount = this.roommates.length || 1;
    const averagePerPerson = totalSpent / roommateCount;

    return {
      totalChores,
      completedChores,
      pendingChores,
      totalSpent,
      averagePerPerson,
      roommateCount
    };
  }

  // --- CHORES & GROCERY TASKS ---
  async addChore(choreData) {
    const created = await dbService.createChore(choreData);
    await this.refreshData();
    sound.play('click');
    this.notify('CHORE_ADDED', created);
    return created;
  }

  async toggleGroceryItem(choreId, itemId) {
    const chore = this.chores.find(c => c.id === choreId);
    if (!chore || !Array.isArray(chore.grocery_items)) return;

    const item = chore.grocery_items.find(i => i.id === itemId);
    if (item) {
      item.checked = !item.checked;
      await dbService.updateChore(choreId, { grocery_items: chore.grocery_items });
      await this.refreshData();
      sound.play('click');
      this.notify('GROCERY_ITEM_TOGGLED', { choreId, itemId });
    }
  }

  async toggleChoreStatus(id) {
    const chore = this.chores.find(c => c.id === id);
    if (!chore) return;
    
    let nextStatus = 'pending';
    let completedAt = null;

    if (chore.status === 'pending') {
      nextStatus = 'in_progress';
    } else if (chore.status === 'in_progress') {
      nextStatus = 'completed';
      completedAt = new Date().toISOString();
      sound.play('success');
    } else if (chore.status === 'completed') {
      nextStatus = 'pending';
    }

    const updated = await dbService.updateChore(id, { 
      status: nextStatus,
      completed_at: completedAt
    });
    await this.refreshData();
    this.notify('CHORE_UPDATED', updated);
    return updated;
  }

  async deleteChore(id) {
    await dbService.deleteChore(id);
    await this.refreshData();
    this.notify('CHORE_DELETED', id);
  }

  // --- REVIEWS ---
  async submitReview(choreId, reviewerId, rating, feedback) {
    const chore = this.chores.find(c => c.id === choreId);
    if (!chore || !chore.assigned_to) return;

    const starPoints = parseInt(rating);
    let punctualityBonus = 0;

    if (chore.due_date) {
      const today = new Date().toISOString().split('T')[0];
      if (today <= chore.due_date) {
        punctualityBonus = 1;
      }
    }

    const totalPoints = starPoints + punctualityBonus;

    await dbService.addReview({
      chore_id: choreId,
      reviewer_id: reviewerId,
      assignee_id: chore.assigned_to,
      rating: starPoints,
      feedback,
      points_awarded: totalPoints
    });

    await this.refreshData();
    sound.play('success');
    this.notify('REVIEW_SUBMITTED', { choreId, totalPoints });
  }

  // --- EXPENSES (Equal Bill Splitting) ---
  async addExpense(expenseData) {
    const created = await dbService.createExpense(expenseData);
    await this.refreshData();
    sound.play('click');
    this.notify('EXPENSE_ADDED', created);
    return created;
  }

  async deleteExpense(id) {
    await dbService.deleteExpense(id);
    await this.refreshData();
    this.notify('EXPENSE_DELETED', id);
  }

  // --- REWARDS & SHOP ---
  async proposeReward(title, description, cost, suggestedBy) {
    const created = await dbService.proposeReward({
      title,
      description,
      cost,
      suggested_by: suggestedBy
    });
    await this.refreshData();
    sound.play('click');
    this.notify('REWARD_PROPOSED', created);
    return created;
  }

  async voteProposedReward(proposalId, voterId) {
    const res = await dbService.voteProposedReward(proposalId, voterId, this.roommates.length);
    await this.refreshData();
    if (res && res.promoted) {
      sound.play('success');
    } else {
      sound.play('click');
    }
    this.notify('REWARD_VOTED', res);
    return res;
  }

  async redeemPerk(redeemerId, reward, targetRoommateId) {
    const res = await dbService.redeemReward(redeemerId, reward, targetRoommateId);
    await this.refreshData();
    if (reward.is_flame || reward.cost >= 150) {
      sound.play('flame');
    } else {
      sound.play('success');
    }
    this.notify('PERK_REDEEMED', res);
    return res;
  }

  async togglePerkStatus(redemptionId, newStatus) {
    await dbService.updateRedemptionStatus(redemptionId, newStatus);
    await this.refreshData();
    sound.play('click');
    this.notify('PERK_STATUS_UPDATED', redemptionId);
  }

  // --- ROOMMATES ---
  async addRoommate(roommateData) {
    const created = await dbService.createRoommate(roommateData);
    await this.refreshData();
    sound.play('click');
    this.notify('ROOMMATE_ADDED', created);
    return created;
  }

  async resetData() {
    dbService.resetAllData();
    await this.refreshData();
    this.notify('DATA_RESET');
  }
}

export const state = new AppState();
