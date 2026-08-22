// Supabase Client Wrapper with Grocery Task Checklists & Equal Split Expenses

const STORAGE_KEYS = {
  VERSION: 'roommate_hub_v7_groceries',
  CONFIG: 'roommate_hub_supabase_config',
  SETTINGS: 'roommate_hub_settings_v7',
  ROOMMATES: 'roommate_hub_roommates_v7',
  CHORES: 'roommate_hub_chores_v7',
  EXPENSES: 'roommate_hub_expenses_v7',
  REWARDS: 'roommate_hub_rewards_v7',
  PROPOSED_REWARDS: 'roommate_hub_proposed_rewards_v7',
  REDEMPTIONS: 'roommate_hub_redemptions_v7',
  REVIEWS: 'roommate_hub_reviews_v7'
};

const SEED_DATA = {
  settings: {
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
  },
  roommates: [
    {
      id: '1',
      name: 'Alex',
      color: '#4f46e5',
      avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      points: 65,
      points_balance: 45
    },
    {
      id: '2',
      name: 'Sam',
      color: '#059669',
      avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      points: 88,
      points_balance: 68
    },
    {
      id: '3',
      name: 'Jordan',
      color: '#d97706',
      avatar_url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
      points: 42,
      points_balance: 28
    },
    {
      id: '4',
      name: 'Taylor',
      color: '#7c3aed',
      avatar_url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
      points: 25,
      points_balance: 25
    }
  ],
  chores: [
    {
      id: 'c-1',
      title: 'Weekly Supermarket Grocery Run',
      description: 'Pick up shared apartment essentials for the week',
      chore_type: 'grocery',
      grocery_items: [
        { id: 'g-1', text: 'Whole Milk (2L)', checked: false },
        { id: 'g-2', text: 'Farm Eggs (pack of 12)', checked: true },
        { id: 'g-3', text: 'Sourdough Bread', checked: false },
        { id: 'g-4', text: 'Dishwashing Liquid & Sponges', checked: false }
      ],
      assigned_to: '1',
      due_date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
      priority: 'high',
      status: 'pending',
      frequency: 'weekly',
      avg_rating: 0,
      review_count: 0
    },
    {
      id: 'c-2',
      title: 'Living room vacuum and tidy up',
      description: 'Keep communal study tables clean and organized',
      chore_type: 'task',
      grocery_items: [],
      assigned_to: '2',
      due_date: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
      priority: 'medium',
      status: 'pending',
      frequency: 'weekly',
      avg_rating: 0,
      review_count: 0
    },
    {
      id: 'c-3',
      title: 'Kitchen countertop wipe down',
      description: 'Cleaned stovetop and placed dishes away',
      chore_type: 'task',
      grocery_items: [],
      assigned_to: '3',
      due_date: new Date(Date.now() - 86400000).toISOString().split('T')[0],
      priority: 'high',
      status: 'completed',
      frequency: 'weekly',
      avg_rating: 5,
      review_count: 1
    }
  ],
  expenses: [
    {
      id: 'e-1',
      title: 'Supermarket Groceries & Essentials',
      amount: 1450,
      category: 'groceries',
      paid_by: '1',
      date: new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0],
      notes: 'Milk, eggs, coffee, bread, cooking oil'
    },
    {
      id: 'e-2',
      title: 'High-speed Fiber Internet Bill',
      amount: 1199,
      category: 'utilities',
      paid_by: '2',
      date: new Date(Date.now() - 86400000 * 5).toISOString().split('T')[0],
      notes: 'Monthly unlimited high-speed plan'
    },
    {
      id: 'e-3',
      title: 'Household Cleaning Supplies',
      amount: 450,
      category: 'supplies',
      paid_by: '3',
      date: new Date(Date.now() - 86400000 * 1).toISOString().split('T')[0],
      notes: 'Sponges, dish soap and trash bags'
    }
  ],
  rewards: [
    {
      id: 'r-1',
      title: 'Coffee / Beverage Delivery',
      description: 'Target roommate prepares or brings you your favorite drink',
      cost: 25,
      category: 'service',
      is_flame: false,
      is_custom: false
    },
    {
      id: 'r-2',
      title: '24-Hour Music & TV Dictator',
      description: 'Complete aux and media freedom in the common room for an entire day',
      cost: 35,
      category: 'fun',
      is_flame: false,
      is_custom: false
    },
    {
      id: 'r-3',
      title: 'Cook Dinner / Late Night Snack',
      description: 'Target roommate cooks a hot meal, snack or midnight food for you',
      cost: 50,
      category: 'service',
      is_flame: false,
      is_custom: false
    },
    {
      id: 'r-4',
      title: 'Chore Exemption Pass',
      description: 'Skip your turn on one assigned task without having to swap',
      cost: 75,
      category: 'privilege',
      is_flame: false,
      is_custom: false
    },
    {
      id: 'r-5',
      title: 'One Free Dare (ANYTHING GOES)',
      description: 'The ultimate power: issue any dare to any roommate. No refusals allowed!',
      cost: 200,
      category: 'ultimate',
      is_flame: true,
      is_custom: false
    }
  ],
  proposed_rewards: [
    {
      id: 'prop-1',
      title: 'Weekend Morning Silence Pact',
      description: 'No loud cooking or music before 11:30 AM on Sunday',
      cost: 30,
      suggested_by: '3',
      approvals: ['3', '1']
    }
  ],
  redemptions: [
    {
      id: 'rd-1',
      reward_id: 'r-1',
      reward_title: 'Coffee / Beverage Delivery',
      cost: 25,
      redeemed_by: '2',
      target_roommate: '1',
      status: 'active',
      date: new Date().toISOString().split('T')[0]
    }
  ],
  reviews: []
};

class SupabaseService {
  constructor() {
    this.client = null;
    this.isLive = false;
    this.config = this.loadConfig();
    this.initializeLocalData();
  }

  loadConfig() {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CONFIG);
      return saved ? JSON.parse(saved) : { url: '', anonKey: '' };
    } catch {
      return { url: '', anonKey: '' };
    }
  }

  saveConfig(url, anonKey) {
    this.config = { url: url.trim(), anonKey: anonKey.trim() };
    localStorage.setItem(STORAGE_KEYS.CONFIG, JSON.stringify(this.config));
  }

  initializeLocalData() {
    if (!localStorage.getItem(STORAGE_KEYS.SETTINGS)) {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(SEED_DATA.settings));
    }
    if (!localStorage.getItem(STORAGE_KEYS.ROOMMATES)) {
      localStorage.setItem(STORAGE_KEYS.ROOMMATES, JSON.stringify(SEED_DATA.roommates));
    }
    if (!localStorage.getItem(STORAGE_KEYS.CHORES)) {
      localStorage.setItem(STORAGE_KEYS.CHORES, JSON.stringify(SEED_DATA.chores));
    }
    if (!localStorage.getItem(STORAGE_KEYS.EXPENSES)) {
      localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(SEED_DATA.expenses));
    }
    if (!localStorage.getItem(STORAGE_KEYS.REWARDS)) {
      localStorage.setItem(STORAGE_KEYS.REWARDS, JSON.stringify(SEED_DATA.rewards));
    }
    if (!localStorage.getItem(STORAGE_KEYS.PROPOSED_REWARDS)) {
      localStorage.setItem(STORAGE_KEYS.PROPOSED_REWARDS, JSON.stringify(SEED_DATA.proposed_rewards));
    }
    if (!localStorage.getItem(STORAGE_KEYS.REDEMPTIONS)) {
      localStorage.setItem(STORAGE_KEYS.REDEMPTIONS, JSON.stringify(SEED_DATA.redemptions));
    }
    if (!localStorage.getItem(STORAGE_KEYS.REVIEWS)) {
      localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(SEED_DATA.reviews));
    }
  }

  async connect(url, anonKey) {
    if (!url || !anonKey) {
      this.client = null;
      this.isLive = false;
      return { success: false, mode: 'local', message: 'Using Local Storage Mode' };
    }

    try {
      if (typeof window.supabase === 'undefined' || !window.supabase.createClient) {
        throw new Error('Supabase library not loaded');
      }

      this.client = window.supabase.createClient(url, anonKey);
      const { data, error } = await this.client.from('roommates').select('count', { count: 'exact', head: true });
      if (error) throw error;

      this.isLive = true;
      this.saveConfig(url, anonKey);
      return { success: true, mode: 'supabase', message: 'Connected to Supabase Database' };
    } catch (err) {
      this.isLive = false;
      return { success: false, mode: 'local', message: `Supabase Error: ${err.message || 'Check credentials'}` };
    }
  }

  // --- SETTINGS ---
  async getSettings() {
    if (this.isLive && this.client) {
      const { data, error } = await this.client.from('settings').select('*').eq('id', 'app_settings').maybeSingle();
      if (!error && data) return data;
    }
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.SETTINGS) || JSON.stringify(SEED_DATA.settings));
  }

  async updateSettings(settings) {
    if (this.isLive && this.client) {
      await this.client.from('settings').upsert({ id: 'app_settings', ...settings });
    }
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    return settings;
  }

  // --- ROOMMATES ---
  async getRoommates() {
    if (this.isLive && this.client) {
      const { data, error } = await this.client.from('roommates').select('*').order('points', { ascending: false });
      if (!error && data) return data;
    }
    const current = JSON.parse(localStorage.getItem(STORAGE_KEYS.ROOMMATES) || '[]');
    return current.sort((a, b) => (b.points || 0) - (a.points || 0));
  }

  async createRoommate(roommate) {
    const newRoommate = {
      ...roommate,
      id: roommate.id || (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : 'rm-' + Date.now()),
      points: roommate.points || 0,
      points_balance: roommate.points_balance || 0
    };

    if (this.isLive && this.client) {
      const { data, error } = await this.client.from('roommates').insert([newRoommate]).select().single();
      if (!error && data) return data;
    }

    const current = JSON.parse(localStorage.getItem(STORAGE_KEYS.ROOMMATES) || '[]');
    current.push(newRoommate);
    localStorage.setItem(STORAGE_KEYS.ROOMMATES, JSON.stringify(current));
    return newRoommate;
  }

  async updateRoommate(id, updates) {
    if (this.isLive && this.client) {
      await this.client.from('roommates').update(updates).eq('id', id);
    }
    const current = JSON.parse(localStorage.getItem(STORAGE_KEYS.ROOMMATES) || '[]');
    const idx = current.findIndex(r => r.id === id);
    if (idx !== -1) {
      current[idx] = { ...current[idx], ...updates };
      localStorage.setItem(STORAGE_KEYS.ROOMMATES, JSON.stringify(current));
      return current[idx];
    }
    return null;
  }

  // --- CHORES ---
  async getChores() {
    if (this.isLive && this.client) {
      const { data, error } = await this.client.from('chores').select('*').order('created_at', { ascending: false });
      if (!error && data) return data;
    }
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.CHORES) || '[]');
  }

  async createChore(chore) {
    const newChore = {
      ...chore,
      id: chore.id || (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : 'c-' + Date.now()),
      chore_type: chore.chore_type || 'task',
      grocery_items: chore.grocery_items || [],
      status: chore.status || 'pending',
      avg_rating: 0,
      review_count: 0,
      created_at: new Date().toISOString()
    };

    if (this.isLive && this.client) {
      const { data, error } = await this.client.from('chores').insert([newChore]).select().single();
      if (!error && data) return data;
    }

    const current = JSON.parse(localStorage.getItem(STORAGE_KEYS.CHORES) || '[]');
    current.unshift(newChore);
    localStorage.setItem(STORAGE_KEYS.CHORES, JSON.stringify(current));
    return newChore;
  }

  async updateChore(id, updates) {
    if (this.isLive && this.client) {
      await this.client.from('chores').update(updates).eq('id', id);
    }
    const current = JSON.parse(localStorage.getItem(STORAGE_KEYS.CHORES) || '[]');
    const idx = current.findIndex(c => c.id === id);
    if (idx !== -1) {
      current[idx] = { ...current[idx], ...updates };
      localStorage.setItem(STORAGE_KEYS.CHORES, JSON.stringify(current));
      return current[idx];
    }
    return null;
  }

  async deleteChore(id) {
    if (this.isLive && this.client) {
      await this.client.from('chores').delete().eq('id', id);
    }
    const current = JSON.parse(localStorage.getItem(STORAGE_KEYS.CHORES) || '[]');
    localStorage.setItem(STORAGE_KEYS.CHORES, JSON.stringify(current.filter(c => c.id !== id)));
    return true;
  }

  // --- REVIEWS ---
  async addReview(reviewData) {
    const review = {
      ...reviewData,
      id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : 'rev-' + Date.now(),
      created_at: new Date().toISOString()
    };

    if (this.isLive && this.client) {
      await this.client.from('chore_reviews').insert([review]);
    }

    const current = JSON.parse(localStorage.getItem(STORAGE_KEYS.REVIEWS) || '[]');
    current.push(review);
    localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(current));

    const roommates = await this.getRoommates();
    const target = roommates.find(r => r.id === review.assignee_id);
    if (target) {
      const addedPoints = parseInt(review.points_awarded) || 0;
      await this.updateRoommate(target.id, {
        points: (target.points || 0) + addedPoints,
        points_balance: (target.points_balance || 0) + addedPoints
      });
    }

    const choreReviews = current.filter(r => r.chore_id === review.chore_id);
    const avg = choreReviews.reduce((sum, r) => sum + r.rating, 0) / choreReviews.length;
    await this.updateChore(review.chore_id, {
      avg_rating: parseFloat(avg.toFixed(1)),
      review_count: choreReviews.length
    });

    return review;
  }

  // --- EXPENSES (Equal Split) ---
  async getExpenses() {
    if (this.isLive && this.client) {
      const { data, error } = await this.client.from('expenses').select('*').order('date', { ascending: false });
      if (!error && data) return data;
    }
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.EXPENSES) || '[]');
  }

  async createExpense(expense) {
    const newExpense = {
      ...expense,
      id: expense.id || (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : 'e-' + Date.now()),
      amount: parseFloat(expense.amount) || 0,
      created_at: new Date().toISOString()
    };

    if (this.isLive && this.client) {
      const { data, error } = await this.client.from('expenses').insert([newExpense]).select().single();
      if (!error && data) return data;
    }

    const current = JSON.parse(localStorage.getItem(STORAGE_KEYS.EXPENSES) || '[]');
    current.unshift(newExpense);
    localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(current));
    return newExpense;
  }

  async deleteExpense(id) {
    if (this.isLive && this.client) {
      await this.client.from('expenses').delete().eq('id', id);
    }
    const current = JSON.parse(localStorage.getItem(STORAGE_KEYS.EXPENSES) || '[]');
    localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(current.filter(e => e.id !== id)));
    return true;
  }

  async updateExpense(id, updates) {
    if (this.isLive && this.client) {
      await this.client.from('expenses').update(updates).eq('id', id);
    }
    const current = JSON.parse(localStorage.getItem(STORAGE_KEYS.EXPENSES) || '[]');
    const idx = current.findIndex(e => e.id === id);
    if (idx !== -1) {
      current[idx] = { ...current[idx], ...updates };
      localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(current));
      return current[idx];
    }
    return null;
  }

  // --- ACTIVE REWARDS ---
  async getRewards() {
    if (this.isLive && this.client) {
      const { data, error } = await this.client.from('rewards').select('*').order('cost', { ascending: true });
      if (!error && data) return data;
    }
    const current = JSON.parse(localStorage.getItem(STORAGE_KEYS.REWARDS) || '[]');
    return current.sort((a, b) => (a.cost || 0) - (b.cost || 0));
  }

  async addActiveReward(reward) {
    const newReward = {
      ...reward,
      id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : 'r-' + Date.now(),
      cost: parseInt(reward.cost) || 25,
      is_flame: Boolean(reward.is_flame),
      is_custom: true,
      created_at: new Date().toISOString()
    };

    if (this.isLive && this.client) {
      await this.client.from('rewards').insert([newReward]);
    }

    const current = JSON.parse(localStorage.getItem(STORAGE_KEYS.REWARDS) || '[]');
    current.push(newReward);
    localStorage.setItem(STORAGE_KEYS.REWARDS, JSON.stringify(current));
    return newReward;
  }

  // --- PROPOSED REWARDS ---
  async getProposedRewards() {
    if (this.isLive && this.client) {
      const { data, error } = await this.client.from('proposed_rewards').select('*').order('created_at', { ascending: false });
      if (!error && data) return data;
    }
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.PROPOSED_REWARDS) || '[]');
  }

  async proposeReward(proposal) {
    const newProposal = {
      ...proposal,
      id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : 'prop-' + Date.now(),
      cost: parseInt(proposal.cost) || 25,
      approvals: [proposal.suggested_by],
      created_at: new Date().toISOString()
    };

    if (this.isLive && this.client) {
      await this.client.from('proposed_rewards').insert([newProposal]);
    }

    const current = JSON.parse(localStorage.getItem(STORAGE_KEYS.PROPOSED_REWARDS) || '[]');
    current.unshift(newProposal);
    localStorage.setItem(STORAGE_KEYS.PROPOSED_REWARDS, JSON.stringify(current));
    return newProposal;
  }

  async voteProposedReward(proposalId, voterId, totalRoommateCount) {
    const current = JSON.parse(localStorage.getItem(STORAGE_KEYS.PROPOSED_REWARDS) || '[]');
    const idx = current.findIndex(p => p.id === proposalId);
    if (idx === -1) return null;

    const proposal = current[idx];
    if (!proposal.approvals.includes(voterId)) {
      proposal.approvals.push(voterId);
    }

    if (proposal.approvals.length >= totalRoommateCount) {
      await this.addActiveReward({
        title: proposal.title,
        description: proposal.description,
        cost: proposal.cost,
        category: 'custom',
        is_flame: proposal.cost >= 150
      });

      current.splice(idx, 1);
      localStorage.setItem(STORAGE_KEYS.PROPOSED_REWARDS, JSON.stringify(current));

      if (this.isLive && this.client) {
        await this.client.from('proposed_rewards').delete().eq('id', proposalId);
      }
      return { promoted: true, title: proposal.title };
    }

    current[idx] = proposal;
    localStorage.setItem(STORAGE_KEYS.PROPOSED_REWARDS, JSON.stringify(current));

    if (this.isLive && this.client) {
      await this.client.from('proposed_rewards').update({ approvals: proposal.approvals }).eq('id', proposalId);
    }
    return { promoted: false, approvals: proposal.approvals };
  }

  // --- REDEMPTIONS ---
  async getRedemptions() {
    if (this.isLive && this.client) {
      const { data, error } = await this.client.from('redemptions').select('*').order('created_at', { ascending: false });
      if (!error && data) return data;
    }
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.REDEMPTIONS) || '[]');
  }

  async redeemReward(redeemerId, reward, targetRoommateId = null) {
    const cost = parseInt(reward.cost) || 0;
    const roommates = await this.getRoommates();
    const redeemer = roommates.find(r => r.id === redeemerId);

    if (!redeemer || (redeemer.points_balance || 0) < cost) {
      throw new Error(`Insufficient points. Need ${cost} points (You have ${redeemer ? redeemer.points_balance || 0 : 0})`);
    }

    await this.updateRoommate(redeemerId, {
      points_balance: (redeemer.points_balance || 0) - cost
    });

    const newRedemption = {
      id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : 'rd-' + Date.now(),
      reward_id: reward.id,
      reward_title: reward.title,
      cost,
      redeemed_by: redeemerId,
      target_roommate: targetRoommateId,
      status: 'active',
      date: new Date().toISOString().split('T')[0],
      created_at: new Date().toISOString()
    };

    if (this.isLive && this.client) {
      await this.client.from('redemptions').insert([newRedemption]);
    }

    const current = JSON.parse(localStorage.getItem(STORAGE_KEYS.REDEMPTIONS) || '[]');
    current.unshift(newRedemption);
    localStorage.setItem(STORAGE_KEYS.REDEMPTIONS, JSON.stringify(current));
    return newRedemption;
  }

  async updateRedemptionStatus(id, status) {
    if (this.isLive && this.client) {
      await this.client.from('redemptions').update({ status }).eq('id', id);
    }
    const current = JSON.parse(localStorage.getItem(STORAGE_KEYS.REDEMPTIONS) || '[]');
    const idx = current.findIndex(rd => rd.id === id);
    if (idx !== -1) {
      current[idx].status = status;
      localStorage.setItem(STORAGE_KEYS.REDEMPTIONS, JSON.stringify(current));
      return current[idx];
    }
    return null;
  }

  resetAllData() {
    localStorage.removeItem(STORAGE_KEYS.SETTINGS);
    localStorage.removeItem(STORAGE_KEYS.ROOMMATES);
    localStorage.removeItem(STORAGE_KEYS.CHORES);
    localStorage.removeItem(STORAGE_KEYS.EXPENSES);
    localStorage.removeItem(STORAGE_KEYS.REWARDS);
    localStorage.removeItem(STORAGE_KEYS.PROPOSED_REWARDS);
    localStorage.removeItem(STORAGE_KEYS.REDEMPTIONS);
    localStorage.removeItem(STORAGE_KEYS.REVIEWS);
    this.initializeLocalData();
  }
}

export const dbService = new SupabaseService();
