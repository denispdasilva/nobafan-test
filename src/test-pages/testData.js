// Shared mock data for all test pages

export const MOCK_TEAMS = [
  { id: "t1", name: "Thunder U10 Boys", age_group: "U10", gender: "boys", season: "2026", club_id: "c1" },
  { id: "t2", name: "Lightning U10 Girls", age_group: "U10", gender: "girls", season: "2026", club_id: "c1" },
  { id: "t3", name: "Storm U12 Boys", age_group: "U12", gender: "boys", season: "2026", club_id: "c1" },
  { id: "t4", name: "Blaze U12 Girls", age_group: "U12", gender: "girls", season: "2026", club_id: "c1" },
  { id: "t5", name: "Falcons U14 Boys", age_group: "U14", gender: "boys", season: "2026", club_id: "c1" },
  { id: "t6", name: "Hawks U14 Girls", age_group: "U14", gender: "girls", season: "2026", club_id: "c1" },
  { id: "t7", name: "Wolves U16 Boys", age_group: "U16", gender: "boys", season: "2026", club_id: "c1" },
  { id: "t8", name: "Tigers U16 Girls", age_group: "U16", gender: "girls", season: "2026", club_id: "c1" },
];

export const MOCK_EVENTS = [
  { id: "e1", team_id: "t1", event_type: "positive", subtype: "Positive Cheer", value: 5, created_at: "2026-02-20T10:00:00Z" },
  { id: "e2", team_id: "t1", event_type: "positive", subtype: "Sportsmanship", value: 10, created_at: "2026-02-21T11:00:00Z" },
  { id: "e3", team_id: "t1", event_type: "negative", subtype: "Verbal Warning", value: -5, created_at: "2026-02-22T09:00:00Z" },
  { id: "e4", team_id: "t2", event_type: "positive", subtype: "Team Support", value: 3, created_at: "2026-02-20T10:00:00Z" },
  { id: "e5", team_id: "t2", event_type: "positive", subtype: "Respectful Conduct", value: 7, created_at: "2026-02-21T14:00:00Z" },
  { id: "e6", team_id: "t3", event_type: "positive", subtype: "Positive Cheer", value: 5, created_at: "2026-02-19T10:00:00Z" },
  { id: "e7", team_id: "t3", event_type: "incident", subtype: "Minor", value: -10, created_at: "2026-02-22T15:00:00Z" },
  { id: "e8", team_id: "t4", event_type: "positive", subtype: "Sportsmanship", value: 10, created_at: "2026-02-18T10:00:00Z" },
  { id: "e9", team_id: "t4", event_type: "positive", subtype: "Positive Cheer", value: 5, created_at: "2026-02-20T10:00:00Z" },
  { id: "e10", team_id: "t5", event_type: "incident", subtype: "Moderate", value: -20, created_at: "2026-02-21T16:00:00Z" },
  { id: "e11", team_id: "t5", event_type: "positive", subtype: "Respectful Conduct", value: 7, created_at: "2026-02-22T10:00:00Z" },
  { id: "e12", team_id: "t6", event_type: "positive", subtype: "Positive Cheer", value: 5, created_at: "2026-02-22T10:00:00Z" },
  { id: "e13", team_id: "t6", event_type: "positive", subtype: "Team Support", value: 3, created_at: "2026-02-23T10:00:00Z" },
  { id: "e14", team_id: "t7", event_type: "negative", subtype: "Verbal Warning", value: -5, created_at: "2026-02-20T14:00:00Z" },
  { id: "e15", team_id: "t7", event_type: "incident", subtype: "Minor", value: -10, created_at: "2026-02-21T15:00:00Z" },
  { id: "e16", team_id: "t8", event_type: "positive", subtype: "Sportsmanship", value: 10, created_at: "2026-02-22T10:00:00Z" },
];

export const MOCK_PARENT_TRAINING = [
  { id: "pt1", team_id: "t1", parent_id: "p1", completed: true },
  { id: "pt2", team_id: "t1", parent_id: "p2", completed: true },
  { id: "pt3", team_id: "t1", parent_id: "p3", completed: false },
  { id: "pt4", team_id: "t2", parent_id: "p4", completed: true },
  { id: "pt5", team_id: "t2", parent_id: "p5", completed: true },
  { id: "pt6", team_id: "t3", parent_id: "p6", completed: false },
  { id: "pt7", team_id: "t3", parent_id: "p7", completed: false },
  { id: "pt8", team_id: "t4", parent_id: "p8", completed: true },
  { id: "pt9", team_id: "t5", parent_id: "p9", completed: false },
  { id: "pt10", team_id: "t6", parent_id: "p10", completed: true },
  { id: "pt11", team_id: "t7", parent_id: "p11", completed: false },
  { id: "pt12", team_id: "t8", parent_id: "p12", completed: true },
];

export const MOCK_REFEREE_FEEDBACK = [
  { id: "rf1", team_id: "t1", referee_name: "John Smith", rating: 4, notes: "Good sideline behavior overall", tags: "positive", created_at: "2026-02-20T18:00:00Z" },
  { id: "rf2", team_id: "t1", referee_name: "Maria Garcia", rating: 5, notes: "Excellent sportsmanship from parents and coaches", tags: "positive,exemplary", created_at: "2026-02-22T18:00:00Z" },
  { id: "rf3", team_id: "t2", referee_name: "John Smith", rating: 4, notes: "Well-behaved sideline", tags: "positive", created_at: "2026-02-21T18:00:00Z" },
  { id: "rf4", team_id: "t3", referee_name: "Maria Garcia", rating: 3, notes: "Some complaints but manageable", tags: "neutral", created_at: "2026-02-22T18:00:00Z" },
  { id: "rf5", team_id: "t4", referee_name: "John Smith", rating: 5, notes: "Outstanding environment", tags: "positive,exemplary", created_at: "2026-02-20T18:00:00Z" },
  { id: "rf6", team_id: "t5", referee_name: "Maria Garcia", rating: 2, notes: "Parent confronted assistant referee", tags: "parent issue,negative", created_at: "2026-02-21T18:00:00Z" },
  { id: "rf7", team_id: "t6", referee_name: "John Smith", rating: 4, notes: "Supportive parents", tags: "positive", created_at: "2026-02-23T18:00:00Z" },
  { id: "rf8", team_id: "t7", referee_name: "Maria Garcia", rating: 2, notes: "Coach was argumentative about calls", tags: "coach behavior,negative", created_at: "2026-02-21T18:00:00Z" },
  { id: "rf9", team_id: "t8", referee_name: "John Smith", rating: 4, notes: "Respectful interactions", tags: "positive", created_at: "2026-02-22T18:00:00Z" },
];

export const MOCK_BEHAVIOR_EVENTS = [
  { id: "be1", team_id: "t1", event_type: "Positive Cheer", value: 5, notes: "Parents cheered for both teams after a great play", created_at: "2026-02-20T10:30:00Z" },
  { id: "be2", team_id: "t1", event_type: "Sportsmanship", value: 10, notes: "Coach praised opposing team's performance", created_at: "2026-02-21T11:15:00Z" },
  { id: "be3", team_id: "t1", event_type: "Team Support", value: 3, notes: "Parents organized post-game snacks for both teams", created_at: "2026-02-22T09:45:00Z" },
  { id: "be4", team_id: "t3", event_type: "Positive Cheer", value: 5, notes: "Encouraging cheers throughout match", created_at: "2026-02-19T10:30:00Z" },
  { id: "be5", team_id: "t3", event_type: "Respectful Conduct", value: 7, notes: "Parents thanked referee after game", created_at: "2026-02-20T14:00:00Z" },
];

export const MOCK_INCIDENTS = [
  { id: "i1", team_id: "t1", severity: "Minor", severity_value: 10, notes: "Parent raised voice at referee briefly", created_at: "2026-02-22T15:30:00Z" },
  { id: "i2", team_id: "t3", severity: "Minor", severity_value: 10, notes: "Sideline spectator made negative comments about a player", created_at: "2026-02-22T15:00:00Z" },
  { id: "i3", team_id: "t5", severity: "Moderate", severity_value: 20, notes: "Parent confronted the assistant referee at halftime", created_at: "2026-02-21T16:00:00Z" },
  { id: "i4", team_id: "t7", severity: "Minor", severity_value: 10, notes: "Coach made disparaging remark about opposing team", created_at: "2026-02-21T15:00:00Z" },
];

export const MOCK_MODULES = [
  { id: "m1", name: "Positive Sideline Behavior", season: null },
  { id: "m2", name: "Understanding the Rules", season: null },
  { id: "m3", name: "Supporting Your Child in Sports", season: null },
  { id: "m4", name: "Communicating with Coaches", season: null },
  { id: "m5", name: "Referee Respect & Fair Play", season: "2026" },
];

export const MOCK_PARENT_MODULE_PROGRESS = [
  { id: "pmp1", parent_id: "p1", module_id: "m1", season: "2026", completed: true },
  { id: "pmp2", parent_id: "p1", module_id: "m2", season: "2026", completed: true },
  { id: "pmp3", parent_id: "p1", module_id: "m3", season: "2026", completed: false },
  { id: "pmp4", parent_id: "p1", module_id: "m4", season: "2026", completed: false },
  { id: "pmp5", parent_id: "p1", module_id: "m5", season: "2026", completed: false },
];

export const MOCK_PLAYERS = [
  { id: "pl1", name: "Liam Johnson", team_id: "t1", age_group: "U10", position: "Forward", jersey_number: 9 },
  { id: "pl2", name: "Emma Wilson", team_id: "t2", age_group: "U10", position: "Midfielder", jersey_number: 7 },
  { id: "pl3", name: "Noah Brown", team_id: "t3", age_group: "U12", position: "Defender", jersey_number: 4 },
  { id: "pl4", name: "Olivia Davis", team_id: "t4", age_group: "U12", position: "Goalkeeper", jersey_number: 1 },
];

export const MOCK_SCHEDULE = [
  { id: "g1", team_id: "t1", opponent: "Eagles FC", date: "2026-03-01T10:00:00Z", location: "Field A - North Park", type: "League Match" },
  { id: "g2", team_id: "t1", opponent: "Panthers SC", date: "2026-03-08T14:00:00Z", location: "Field B - South Complex", type: "League Match" },
  { id: "g3", team_id: "t1", opponent: "Dragons United", date: "2026-03-15T09:00:00Z", location: "Field C - East Fields", type: "Cup Match" },
  { id: "g4", team_id: "t1", opponent: "Lions FC", date: "2026-03-22T11:00:00Z", location: "Field A - North Park", type: "League Match" },
];
