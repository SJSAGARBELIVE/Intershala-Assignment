-- RLS & policies for leads (select/insert)
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;

-- Allow admins to select any lead
CREATE POLICY IF NOT EXISTS allow_admin_read
ON leads FOR SELECT
USING (auth.jwt() ->> 'role' = 'admin');

-- Allow counselors to read leads assigned to them or assigned to their team
-- Assumes user_teams(user_id, team_id) table exists
CREATE POLICY IF NOT EXISTS counselor_read_owner_or_team
ON leads FOR SELECT
USING (
  auth.jwt() ->> 'role' = 'counselor'
  AND (
    owner_id = auth.uid()
    OR EXISTS (
      SELECT 1
      FROM user_teams ut
      WHERE ut.user_id = auth.uid()
      AND ut.team_id IN (
        SELECT team_id FROM user_teams WHERE user_id = leads.owner_id
      )
    )
  )
);

-- INSERT policies
CREATE POLICY IF NOT EXISTS allow_admin_insert
ON leads FOR INSERT
WITH CHECK (auth.jwt() ->> 'role' = 'admin');

CREATE POLICY IF NOT EXISTS counselor_insert_own
ON leads FOR INSERT
WITH CHECK (
  auth.jwt() ->> 'role' = 'counselor'
  AND owner_id = auth.uid()
);
