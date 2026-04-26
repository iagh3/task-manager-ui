/* ─── API Client ─────────────────────────────────────────────────── */
class API {
    /* ── Token helpers ───────────────────────────────────────────── */
    get token() {
        return localStorage.getItem("tm_token");
    }
    set token(v) {
        if (v) localStorage.setItem("tm_token", v);
        else localStorage.removeItem("tm_token");
    }

    _headers() {
        const h = { "Content-Type": "application/json" };
        if (this.token) h["Authorization"] = `Bearer ${this.token}`;
        return h;
    }

    /* ── Core request ────────────────────────────────────────────── */
    async _req(method, path, body) {
        if (CONFIG.DEMO_MODE) return this._demoReq(method, path, body);

        const res = await fetch(`${CONFIG.API_BASE}${path}`, {
            method,
            headers: this._headers(),
            body: body !== undefined ? JSON.stringify(body) : undefined,
        });

        if (res.status === 401) {
            this.logout();
            window.location.href = "index.html";
            throw new Error("Session expired. Please log in again.");
        }

        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.detail || `HTTP ${res.status}`);
        return data;
    }

    /* ── Auth ────────────────────────────────────────────────────── */
    async register(username, email, password) {
        return this._req("POST", "/auth/register", {
            username,
            email,
            password,
        });
    }

    async login(email, password) {
        const data = await this._req("POST", "/auth/login", {
            email,
            password,
        });
        if (data.access_token) this.token = data.access_token;
        return data;
    }

    async getMe() {
        return this._req("GET", "/users/me");
    }

    /* ── Tasks ───────────────────────────────────────────────────── */
    async getTasks(filters = {}) {
        const q = new URLSearchParams(filters).toString();
        return this._req("GET", `/tasks${q ? "?" + q : ""}`);
    }

    async createTask(payload) {
        return this._req("POST", "/tasks", payload);
    }

    async updateTask(id, payload) {
        return this._req("PUT", `/tasks/${id}`, payload);
    }

    async deleteTask(id) {
        return this._req("DELETE", `/tasks/${id}`);
    }

    /* ── Session ─────────────────────────────────────────────────── */
    logout() {
        localStorage.removeItem("tm_token");
        localStorage.removeItem("tm_user");
        localStorage.removeItem("tm_demo");
        localStorage.removeItem("tm_demo_tasks");
        CONFIG.DEMO_MODE = false;
    }

    /* ── Demo mode ───────────────────────────────────────────────── */
    _nextId = 100;
    _demoTasks = null;

    _getDemoTasks() {
        if (!this._demoTasks) {
            const raw = localStorage.getItem("tm_demo_tasks");
            this._demoTasks = raw
                ? JSON.parse(raw)
                : CONFIG.DEMO_TASKS.map((t) => ({ ...t }));
        }
        return this._demoTasks;
    }

    _saveDemoTasks() {
        localStorage.setItem("tm_demo_tasks", JSON.stringify(this._demoTasks));
    }

    _demoReq(method, path, body) {
        const tasks = this._getDemoTasks();

        if (path === "/users/me") {
            return Promise.resolve(CONFIG.DEMO_USER);
        }

        /* GET /tasks */
        if (path.startsWith("/tasks") && method === "GET") {
            const url = new URL("http://x" + path);
            let result = [...tasks];
            const status = url.searchParams.get("status");
            const priority = url.searchParams.get("priority");
            if (status) result = result.filter((t) => t.status === status);
            if (priority)
                result = result.filter((t) => t.priority === priority);
            return Promise.resolve(result);
        }

        /* POST /tasks */
        if (path === "/tasks" && method === "POST") {
            const t = {
                id: this._nextId++,
                status: "new",
                ...body,
                created_at: new Date().toISOString(),
            };
            tasks.push(t);
            this._saveDemoTasks();
            return Promise.resolve(t);
        }

        const idMatch = path.match(/^\/tasks\/(\d+)$/);
        const id = idMatch ? parseInt(idMatch[1]) : null;

        /* PUT /tasks/:id */
        if (id !== null && method === "PUT") {
            const idx = tasks.findIndex((t) => t.id === id);
            if (idx === -1) return Promise.reject(new Error("Task not found"));
            tasks[idx] = { ...tasks[idx], ...body };
            this._saveDemoTasks();
            return Promise.resolve(tasks[idx]);
        }

        /* DELETE /tasks/:id */
        if (id !== null && method === "DELETE") {
            const idx = tasks.findIndex((t) => t.id === id);
            if (idx !== -1) {
                tasks.splice(idx, 1);
                this._saveDemoTasks();
            }
            return Promise.resolve({ ok: true });
        }

        return Promise.reject(new Error(`Demo: unhandled ${method} ${path}`));
    }
}

const api = new API();
