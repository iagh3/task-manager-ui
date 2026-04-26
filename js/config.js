/* ─── App Configuration ──────────────────────────────────────────── */
/* Override API_BASE before loading this file if needed:
   <script>window.API_BASE = 'https://your-api.example.com';</script>  */

const CONFIG = {
  API_BASE: window.API_BASE || 'http://localhost:8000',

  /* Set to true automatically when demo mode is activated */
  DEMO_MODE: false,

  /* Sample tasks shown in demo mode */
  DEMO_TASKS: [
    {
      id: 1,
      title: 'Design system setup',
      description: 'Configure color tokens, typography and base UI components',
      status: 'done',
      priority: 'high',
      created_at: new Date(Date.now() - 5 * 86400000).toISOString(),
    },
    {
      id: 2,
      title: 'REST API integration',
      description: 'Connect the frontend to all FastAPI backend endpoints',
      status: 'in_progress',
      priority: 'high',
      created_at: new Date(Date.now() - 3 * 86400000).toISOString(),
    },
    {
      id: 3,
      title: 'Mobile-responsive layout',
      description: 'Make the dashboard work on screens from 375 px to 1440 px',
      status: 'in_progress',
      priority: 'medium',
      created_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    },
    {
      id: 4,
      title: 'Write integration tests',
      description: 'Add pytest tests for all CRUD operations via TestClient',
      status: 'new',
      priority: 'medium',
      created_at: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: 5,
      title: 'Docker Compose deployment',
      description: 'Set up Docker Compose with backend + frontend + PostgreSQL',
      status: 'new',
      priority: 'low',
      created_at: new Date().toISOString(),
    },
  ],

  DEMO_USER: { id: 0, username: 'demo_user', email: 'demo@example.com' },
};
