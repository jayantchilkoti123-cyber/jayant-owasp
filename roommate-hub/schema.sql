-- =================================================================
-- Roommate Hub - Supabase Database Schema (Flame Dare & Peer Approvals)
-- Run this in your Supabase SQL Editor (https://app.supabase.com)
-- =================================================================

-- 1. App Settings Table
CREATE TABLE IF NOT EXISTS settings (
    id TEXT PRIMARY KEY DEFAULT 'app_settings',
    currency TEXT NOT NULL DEFAULT 'INR',
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Roommates Table
CREATE TABLE IF NOT EXISTS roommates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    color TEXT NOT NULL DEFAULT '#4f46e5',
    avatar_url TEXT,
    points INTEGER NOT NULL DEFAULT 0,
    points_balance INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Chores Table
CREATE TABLE IF NOT EXISTS chores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    assigned_to UUID REFERENCES roommates(id) ON DELETE SET NULL,
    due_date DATE,
    priority TEXT NOT NULL DEFAULT 'medium',
    status TEXT NOT NULL DEFAULT 'pending',
    frequency TEXT NOT NULL DEFAULT 'weekly',
    completed_at TIMESTAMPTZ,
    avg_rating NUMERIC(3, 2) DEFAULT 0,
    review_count INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 4. Chore Reviews (1 Star = 1 Point)
CREATE TABLE IF NOT EXISTS chore_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    chore_id UUID REFERENCES chores(id) ON DELETE CASCADE,
    reviewer_id UUID REFERENCES roommates(id) ON DELETE CASCADE,
    assignee_id UUID REFERENCES roommates(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    feedback TEXT,
    points_awarded INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 5. Expenses Table
CREATE TABLE IF NOT EXISTS expenses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    amount NUMERIC(10, 2) NOT NULL,
    category TEXT NOT NULL DEFAULT 'groceries',
    paid_by UUID REFERENCES roommates(id) ON DELETE CASCADE,
    split_type TEXT NOT NULL DEFAULT 'equal',
    split_with JSONB NOT NULL DEFAULT '[]'::jsonb,
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 6. Rewards Table (Approved Active Shop Perks)
CREATE TABLE IF NOT EXISTS rewards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    cost INTEGER NOT NULL,
    category TEXT NOT NULL DEFAULT 'privilege',
    is_flame BOOLEAN NOT NULL DEFAULT false,
    created_by UUID REFERENCES roommates(id) ON DELETE SET NULL,
    is_custom BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 7. Proposed Rewards (Pending Roommate Unanimous Vote)
CREATE TABLE IF NOT EXISTS proposed_rewards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    cost INTEGER NOT NULL,
    suggested_by UUID REFERENCES roommates(id) ON DELETE CASCADE,
    approvals JSONB NOT NULL DEFAULT '[]'::jsonb, -- Array of roommate IDs who approved
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 8. Redemptions Table
CREATE TABLE IF NOT EXISTS redemptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reward_id UUID REFERENCES rewards(id) ON DELETE CASCADE,
    reward_title TEXT NOT NULL,
    cost INTEGER NOT NULL,
    redeemed_by UUID REFERENCES roommates(id) ON DELETE CASCADE,
    target_roommate UUID REFERENCES roommates(id) ON DELETE SET NULL,
    status TEXT NOT NULL DEFAULT 'active',
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 9. Enable RLS
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE roommates ENABLE ROW LEVEL SECURITY;
ALTER TABLE chores ENABLE ROW LEVEL SECURITY;
ALTER TABLE chore_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE proposed_rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE redemptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public settings" ON settings FOR ALL USING (true);
CREATE POLICY "Public roommates" ON roommates FOR ALL USING (true);
CREATE POLICY "Public chores" ON chores FOR ALL USING (true);
CREATE POLICY "Public chore_reviews" ON chore_reviews FOR ALL USING (true);
CREATE POLICY "Public expenses" ON expenses FOR ALL USING (true);
CREATE POLICY "Public rewards" ON rewards FOR ALL USING (true);
CREATE POLICY "Public proposed_rewards" ON proposed_rewards FOR ALL USING (true);
CREATE POLICY "Public redemptions" ON redemptions FOR ALL USING (true);

-- 10. Seed Initial Data (Sorted Ascending, 200pt Flaming Dare)
INSERT INTO settings (id, currency) VALUES ('app_settings', 'INR') ON CONFLICT DO NOTHING;

INSERT INTO roommates (name, color, avatar_url, points, points_balance) VALUES
    ('Alex', '#4f46e5', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80', 65, 45),
    ('Sam', '#059669', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80', 88, 68),
    ('Jordan', '#d97706', 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80', 42, 28),
    ('Taylor', '#7c3aed', 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80', 25, 25)
ON CONFLICT DO NOTHING;

INSERT INTO rewards (title, description, cost, category, is_flame, is_custom) VALUES
    ('Coffee / Beverage Delivery', 'Target roommate prepares or brings you your favorite beverage', 25, 'service', false, false),
    ('24-Hour Music & TV Dictator', 'Complete aux and media freedom in the common room for an entire day', 35, 'fun', false, false),
    ('Cook Dinner / Late Night Snack', 'Target roommate cooks a hot meal, snack or midnight food for you', 50, 'service', false, false),
    ('Chore Exemption Pass', 'Skip your turn on one assigned task without having to swap', 75, 'privilege', false, false),
    ('One Free Dare (ANYTHING GOES)', 'The ultimate power: issue any dare to any roommate. No refusals allowed!', 200, 'ultimate', true, false)
ON CONFLICT DO NOTHING;
