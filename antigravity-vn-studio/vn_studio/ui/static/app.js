/* ANTIGRAVITY VN STUDIO — 8-Module Interactive Creative Director Frontend */

const state = {
  view: "dashboard",
  dashboard: null,
  entities: [],
  entityFilter: "all",
  entitySearch: "",
  selectedEntity: null,
  selectedBacklinks: null,
  characters: [],
  story: null,
  questsData: null,
  achievementsData: null,
  agentsData: null,
  proposals: [],
  selectedProposalId: null,
  syncData: null,
  simResult: null,
  simChoiceIds: [],
  simStartSceneId: "",
  lastExport: null,
};

const VIEW_TITLES = {
  dashboard: "DASHBOARD — PROJECT OVERVIEW",
  "world-bible": "WORLD BIBLE — INDEXED OBSIDIAN CANON",
  "story-studio": "STORY STUDIO — ARCS, CHAPTERS, SCENES & DIALOGUE",
  "vn-designer": "VISUAL NOVEL DESIGNER — BRANCHING, FLAGS, ROUTES & SIMULATOR",
  "quests-achievements": "QUEST & ACHIEVEMENT MANAGER",
  "agent-control": "AGENT CONTROL — 9 SPECIALIST STUDIO AGENTS",
  "approval-center": "APPROVAL CENTER — DIFF REVIEW, BACKUP & ROLLBACK",
  "knowledge-sync": "KNOWLEDGE SYNC — VAULT STATUS, DUPLICATES & AUDIT LOG",
};

function esc(v) {
  return String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function showToast(msg, isError = false) {
  const el = document.getElementById("toast-root");
  el.textContent = msg;
  el.style.display = "block";
  el.style.borderColor = isError ? "#f05252" : "#e0b86b";
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => {
    el.style.display = "none";
  }, 3600);
}

async function api(url, options = {}) {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data.detail || `HTTP ${res.status}`;
    showToast(`Error: ${msg}`, true);
    throw new Error(msg);
  }
  return data;
}

function pillClass(status) {
  const s = String(status || "").toLowerCase();
  if (s.includes("canon") || s.includes("established")) return "canon";
  if (s.includes("approved") || s.includes("applied") || s === "success") return "approved";
  if (s.includes("proposed") || s.includes("pending") || s.includes("warning")) return "proposed";
  if (s.includes("error") || s.includes("reject") || s.includes("conflict") || s.includes("stale")) return "error";
  return "draft";
}

function renderDiffHtml(diffText) {
  if (!diffText) return '<span class="muted">(No diff changes)</span>';
  return diffText
    .split("\n")
    .map((line) => {
      if (line.startsWith("+") && !line.startsWith("+++")) {
        return `<span class="diff-add">${esc(line)}</span>`;
      }
      if (line.startsWith("-") && !line.startsWith("---")) {
        return `<span class="diff-del">${esc(line)}</span>`;
      }
      if (line.startsWith("@@")) {
        return `<span class="diff-hunk">${esc(line)}</span>`;
      }
      return `<span>${esc(line)}\n</span>`;
    })
    .join("");
}

async function refreshBadges() {
  const d = await api("/api/dashboard");
  state.dashboard = d;
  document.getElementById("badge-entities").textContent = d.knowledge.entities_total;
  document.getElementById("badge-chars").textContent = d.counts.characters;
  document.getElementById("badge-scenes").textContent = d.counts.scenes;
  document.getElementById("badge-routes").textContent = d.counts.routes;
  document.getElementById("badge-quests").textContent = d.counts.quests + d.counts.achievements;
  document.getElementById("badge-approvals").textContent = d.counts.pending_proposals;
  document.getElementById("vault-ro-indicator").textContent = d.knowledge.vault.read_only
    ? "VAULT: READ-ONLY ✓"
    : "VAULT: READ/WRITE";
  return d;
}

async function switchView(view) {
  state.view = view;
  document.querySelectorAll(".nav-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.view === view);
  });
  document.getElementById("topbar-title").textContent = VIEW_TITLES[view] || view.toUpperCase();
  await loadAndRenderView();
}

async function loadAndRenderView() {
  const root = document.getElementById("view-root");
  try {
    await refreshBadges();
    if (state.view === "dashboard") {
      renderDashboard(root);
    } else if (state.view === "world-bible") {
      const qs = new URLSearchParams();
      if (state.entityFilter !== "all") qs.set("entity_type", state.entityFilter);
      if (state.entitySearch) qs.set("search", state.entitySearch);
      state.entities = await api(`/api/entities?${qs.toString()}`);
      renderWorldBible(root);
    } else if (state.view === "story-studio") {
      [state.story, state.characters] = await Promise.all([api("/api/story"), api("/api/characters")]);
      renderStoryStudio(root);
    } else if (state.view === "vn-designer") {
      [state.story, state.characters] = await Promise.all([api("/api/story"), api("/api/characters")]);
      renderVnDesigner(root);
    } else if (state.view === "quests-achievements") {
      [state.questsData, state.achievementsData, state.story] = await Promise.all([
        api("/api/quests"),
        api("/api/achievements"),
        api("/api/story"),
      ]);
      renderQuestsAchievements(root);
    } else if (state.view === "agent-control") {
      state.agentsData = await api("/api/agents");
      renderAgentControl(root);
    } else if (state.view === "approval-center") {
      state.proposals = await api("/api/proposals");
      if (!state.selectedProposalId && state.proposals.length > 0) {
        state.selectedProposalId = state.proposals[0].proposal_id;
      }
      renderApprovalCenter(root);
    } else if (state.view === "knowledge-sync") {
      state.syncData = await api("/api/sync/history");
      renderKnowledgeSync(root);
    }
  } catch (err) {
    root.innerHTML = `<div class="card"><div class="card-title">Error</div><p>${esc(err.message)}</p></div>`;
  }
}

function renderDashboard(root) {
  const d = state.dashboard;
  const val = d.latest_validation;
  const byType = d.knowledge.entities_by_type || {};
  const byClass = d.knowledge.entities_by_classification || {};

  root.innerHTML = `
    <div class="grid-4 mb-12">
      <div class="card">
        <div class="card-title">Vault Entities Indexed</div>
        <div class="stat-value">${d.knowledge.entities_total}</div>
        <div class="stat-label">${d.knowledge.relationships_resolved} / ${d.knowledge.relationships_total} wikilinks resolved</div>
      </div>
      <div class="card">
        <div class="card-title">Narrative Graph</div>
        <div class="stat-value">${d.counts.arcs} / ${d.counts.chapters} / ${d.counts.scenes}</div>
        <div class="stat-label">Arcs · Chapters · Scenes (${d.counts.choices} Choices)</div>
      </div>
      <div class="card">
        <div class="card-title">Pending Approvals</div>
        <div class="stat-value" style="color:${d.counts.pending_proposals > 0 ? "#fcd34d" : "#34d399"}">${d.counts.pending_proposals}</div>
        <div class="stat-label">All Vault writes require Creative Director sign-off</div>
      </div>
      <div class="card">
        <div class="card-title">Continuity Validation</div>
        <div class="stat-value" style="color:${!val ? "#93a0b8" : val.passed ? "#34d399" : "#f05252"}">${!val ? "NONE" : val.passed ? "PASS" : "FAIL"}</div>
        <div class="stat-label">${val ? `${val.error_count} Errors · ${val.warning_count} Warnings · ${val.info_count} Infos` : "Click Run Continuity Audit"}</div>
      </div>
    </div>

    <div class="grid-2 mb-12">
      <div class="card">
        <div class="card-title">Knowledge Classification Breakdown</div>
        <div class="flex-wrap mb-12">
          ${Object.entries(byClass).map(([k, v]) => `<span class="pill ${pillClass(k)}">${esc(k)}: ${v}</span>`).join("") || '<span class="muted">No indexed entities yet.</span>'}
        </div>
        <div class="card-title mt-10">Entity Types in Vault</div>
        <div class="flex-wrap">
          ${Object.entries(byType).map(([k, v]) => `<span class="pill">${esc(k)}: ${v}</span>`).join("")}
        </div>
      </div>

      <div class="card">
        <div class="card-title">Engine-Agnostic Export Adapters</div>
        <p class="muted" style="margin-top:0">Export the normalized SQLite story, characters, quests &amp; achievements to target formats inside <code>data/exports/</code>.</p>
        <div class="flex-wrap">
          <button class="btn primary" data-export="json">Export JSON Bundle</button>
          <button class="btn teal" data-export="markdown">Export Markdown Script</button>
          <button class="btn" data-export="renpy">Export Ren'Py (.rpy)</button>
        </div>
        ${state.lastExport ? `<div class="diff-box mt-10">${esc(state.lastExport.output_path)}\n\n${esc(state.lastExport.preview)}</div>` : ""}
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">Latest Validation Findings</div>
        <div class="list-scroll" style="max-height:220px">
          ${val && val.findings.length
            ? val.findings.map((f) => `<div class="row-item"><span><strong>${esc(f.code)}</strong> — ${esc(f.message)}</span><span class="pill ${pillClass(f.severity)}">${esc(f.severity)}</span></div>`).join("")
            : '<div class="muted">No validation errors or warnings.</div>'}
        </div>
      </div>
      <div class="card">
        <div class="card-title">Recent Audit Log</div>
        <div class="list-scroll" style="max-height:220px">
          ${d.recent_audits.map((a) => `<div class="row-item"><span><strong class="mono">${esc(a.action)}</strong> · ${esc(a.actor)}</span><span class="muted mono">${esc(a.timestamp)}</span></div>`).join("")}
        </div>
      </div>
    </div>
  `;

  root.querySelectorAll("[data-export]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const adapter = btn.dataset.export;
      state.lastExport = await api("/api/export", {
        method: "POST",
        body: JSON.stringify({ adapter, base_name: "khor_vael_vn" }),
      });
      showToast(`Exported via ${adapter} adapter -> ${state.lastExport.output_path}`);
      renderDashboard(root);
    });
  });
}

function renderWorldBible(root) {
  const types = ["all", "character", "location", "faction", "historical_event", "world_rule", "item", "story_arc", "quest"];
  const sel = state.selectedEntity;
  const bl = state.selectedBacklinks;

  root.innerHTML = `
    <div class="card mb-12">
      <div class="flex-between" style="flex-wrap:wrap">
        <div class="flex-wrap">
          ${types.map((t) => `<button class="btn ${state.entityFilter === t ? "primary" : ""}" data-etype="${t}">${esc(t.toUpperCase())}</button>`).join("")}
        </div>
        <input id="wb-search" class="input" style="max-width:260px" placeholder="Search name, summary, or path..." value="${esc(state.entitySearch)}" />
      </div>
    </div>

    <div class="split-main">
      <div class="card">
        <div class="card-title">Indexed Knowledge Entities (${state.entities.length})</div>
        <div class="list-scroll">
          ${state.entities.map((e) => `
            <div class="row-item ${sel && sel.entity_id === e.entity_id ? "selected" : ""}" data-eid="${esc(e.entity_id)}">
              <div style="min-width:0">
                <div><strong>${esc(e.name)}</strong></div>
                <div class="muted mono" style="font-size:10.5px">${esc(e.source_path || "")}</div>
              </div>
              <div class="flex-wrap">
                <span class="pill">${esc(e.entity_type)}</span>
                <span class="pill ${pillClass(e.classification)}">${esc(e.classification)}</span>
              </div>
            </div>
          `).join("") || '<div class="muted">No matching entities.</div>'}
        </div>
      </div>

      <div class="card">
        <div class="card-title">Entity Dossier &amp; Backlinks</div>
        ${sel ? `
          <div class="mb-12">
            <h3 style="margin:0 0 6px;color:#fff3d6">${esc(sel.name)}</h3>
            <div class="flex-wrap mb-12">
              <span class="pill ${pillClass(sel.classification)}">${esc(sel.classification)}</span>
              <span class="pill">${esc(sel.entity_type)}</span>
              ${sel.tags.slice(0, 6).map((t) => `<span class="pill">#${esc(t)}</span>`).join("")}
            </div>
            <div class="muted mono" style="font-size:11px;margin-bottom:8px">Source: ${esc(sel.source_path)}</div>
            <p style="line-height:1.5">${esc(sel.summary || "No summary extracted.")}</p>
          </div>
          <div class="card-title">Incoming Backlinks (${bl ? bl.backlinks.length : 0})</div>
          <div class="list-scroll" style="max-height:170px">
            ${bl && bl.backlinks.length
              ? bl.backlinks.map((b) => `<div class="row-item"><span>${esc(b.from_name)}</span><span class="muted mono">${esc(b.from_path)}</span></div>`).join("")
              : '<div class="muted">No incoming backlinks.</div>'}
          </div>
        ` : '<div class="muted">Select any World Bible entity on the left to inspect source metadata and backlinks.</div>'}
      </div>
    </div>
  `;

  root.querySelectorAll("[data-etype]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.entityFilter = btn.dataset.etype;
      loadAndRenderView();
    });
  });

  const searchEl = document.getElementById("wb-search");
  searchEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      state.entitySearch = searchEl.value.trim();
      loadAndRenderView();
    }
  });

  root.querySelectorAll("[data-eid]").forEach((row) => {
    row.addEventListener("click", async () => {
      const id = row.dataset.eid;
      state.selectedEntity = state.entities.find((e) => e.entity_id === id) || null;
      state.selectedBacklinks = await api(`/api/entities/${id}/backlinks`);
      renderWorldBible(root);
    });
  });
}

function getAllChaptersAndScenes(story) {
  const chapters = [];
  const scenes = [];
  for (const arc of story?.arcs || []) {
    for (const ch of arc.chapters || []) {
      chapters.push(ch);
      for (const sc of ch.scenes || []) {
        scenes.push(sc);
      }
    }
  }
  return { chapters, scenes };
}

function renderStoryStudio(root) {
  const story = state.story;
  const { chapters, scenes } = getAllChaptersAndScenes(story);

  root.innerHTML = `
    <div class="split-main">
      <div class="card">
        <div class="card-title">Story Hierarchy (Arcs → Chapters → Scenes → Dialogue)</div>
        <div class="list-scroll" style="max-height:620px">
          ${story.arcs.length ? story.arcs.map((a) => `
            <div class="card" style="background:#0d121c">
              <div class="flex-between">
                <strong>ARC: ${esc(a.title)} <span class="muted mono">(${esc(a.arc_id)})</span></strong>
                <span class="pill ${pillClass(a.classification)}">${esc(a.classification)}</span>
              </div>
              <div class="muted" style="margin:4px 0 8px">${esc(a.premise || a.central_conflict || "No premise yet.")}</div>
              ${a.chapters.map((ch) => `
                <div style="margin-left:12px;padding-left:10px;border-left:2px solid #242e42;margin-bottom:8px">
                  <div><strong>${esc(ch.chapter_code)} · ${esc(ch.title)}</strong> <span class="muted mono">(${esc(ch.chapter_id)} · ${esc(ch.timeline_marker)})</span></div>
                  ${ch.scenes.map((sc) => `
                    <div style="margin:6px 0 6px 12px;padding:8px;background:#111827;border:1px solid #242e42;border-radius:5px">
                      <div class="flex-between">
                        <span><strong>Scene: ${esc(sc.title)}</strong> <span class="muted mono">(${esc(sc.scene_id)})</span></span>
                        <span class="pill">${esc(sc.scene_kind)}</span>
                      </div>
                      ${sc.narration ? `<div class="muted" style="font-style:italic;margin-top:4px">${esc(sc.narration)}</div>` : ""}
                      ${sc.dialogues.map((d) => `<div style="margin-top:4px;font-size:12px"><strong style="color:#e0b86b">${esc(d.character_id || d.speaker_type)}:</strong> ${esc(d.text)}</div>`).join("")}
                    </div>
                  `).join("")}
                </div>
              `).join("")}
            </div>
          `).join("") : '<div class="muted">No story arcs yet. Create your first Story Arc on the right (always classified DRAFT until approved).</div>'}
        </div>
      </div>

      <div class="form-stack">
        <div class="card">
          <div class="card-title">1. Create Story Arc (DRAFT)</div>
          <form id="form-arc" class="form-stack">
            <div class="form-row">
              <input class="input" name="title" placeholder="Arc Title (e.g. Act I: Embers Over Ash)" required />
              <select class="select" name="arc_kind">
                <option value="main">main</option><option value="side">side</option>
                <option value="character_route">character_route</option><option value="hidden">hidden</option>
              </select>
            </div>
            <input class="input" name="premise" placeholder="Premise / Central conflict" />
            <button class="btn primary" type="submit">Add Story Arc</button>
          </form>
        </div>

        <div class="card">
          <div class="card-title">2. Create Chapter</div>
          <form id="form-chapter" class="form-stack">
            <div class="form-row">
              <select class="select" name="arc_id" required>
                ${story.arcs.map((a) => `<option value="${esc(a.arc_id)}">${esc(a.title)}</option>`).join("")}
              </select>
              <input class="input" name="chapter_code" placeholder="Code (e.g. I-1)" required />
            </div>
            <div class="form-row">
              <input class="input" name="title" placeholder="Chapter Title" required />
              <input class="input" name="timeline_marker" placeholder="Timeline (e.g. Era V · Day 1)" value="Era V · Day 1" />
            </div>
            <button class="btn primary" type="submit" ${story.arcs.length ? "" : "disabled"}>Add Chapter</button>
          </form>
        </div>

        <div class="card">
          <div class="card-title">3. Create Scene</div>
          <form id="form-scene" class="form-stack">
            <div class="form-row">
              <select class="select" name="chapter_id" required>
                ${chapters.map((c) => `<option value="${esc(c.chapter_id)}">${esc(c.chapter_code)} · ${esc(c.title)}</option>`).join("")}
              </select>
              <select class="select" name="scene_kind">
                <option value="standard">standard</option><option value="flashback">flashback</option>
                <option value="hidden">hidden</option><option value="optional">optional</option>
                <option value="climax">climax</option><option value="ending">ending</option>
              </select>
            </div>
            <div class="form-row">
              <input class="input" name="title" placeholder="Scene Title" required />
              <input class="input" name="background_ref" placeholder="Background Ref (e.g. bg_hearth)" />
            </div>
            <input class="input" name="narration" placeholder="Opening narration text" />
            <button class="btn primary" type="submit" ${chapters.length ? "" : "disabled"}>Add Scene</button>
          </form>
        </div>

        <div class="card">
          <div class="card-title">4. Add Dialogue Line</div>
          <form id="form-dialogue" class="form-stack">
            <div class="form-row">
              <select class="select" name="scene_id" required>
                ${scenes.map((s) => `<option value="${esc(s.scene_id)}">${esc(s.title)} (${esc(s.scene_id)})</option>`).join("")}
              </select>
              <select class="select" name="character_id">
                <option value="">Narrator / No Character</option>
                ${state.characters.map((c) => `<option value="${esc(c.character_id)}">${esc(c.name)}</option>`).join("")}
              </select>
            </div>
            <input class="input" name="text" placeholder="Dialogue or narration line..." required />
            <button class="btn teal" type="submit" ${scenes.length ? "" : "disabled"}>Append Dialogue</button>
          </form>
        </div>
      </div>
    </div>
  `;

  document.getElementById("form-arc").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    await api("/api/story/arcs", { method: "POST", body: JSON.stringify(Object.fromEntries(fd)) });
    showToast("Story Arc created (DRAFT).");
    loadAndRenderView();
  });
  document.getElementById("form-chapter").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    await api("/api/story/chapters", { method: "POST", body: JSON.stringify(Object.fromEntries(fd)) });
    showToast("Chapter created (DRAFT).");
    loadAndRenderView();
  });
  document.getElementById("form-scene").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    await api("/api/story/scenes", { method: "POST", body: JSON.stringify(Object.fromEntries(fd)) });
    showToast("Scene created (DRAFT).");
    loadAndRenderView();
  });
  document.getElementById("form-dialogue").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const charId = fd.get("character_id");
    const sc = scenes.find((s) => s.scene_id === fd.get("scene_id"));
    await api("/api/story/dialogues", {
      method: "POST",
      body: JSON.stringify({
        scene_id: fd.get("scene_id"),
        line_order: (sc?.dialogues?.length || 0) + 1,
        speaker_type: charId ? "character" : "narrator",
        character_id: charId || null,
        text: fd.get("text"),
      }),
    });
    showToast("Dialogue added.");
    loadAndRenderView();
  });
}

function renderVnDesigner(root) {
  const story = state.story;
  const { scenes } = getAllChaptersAndScenes(story);
  const sim = state.simResult;

  root.innerHTML = `
    <div class="grid-2 mb-12">
      <div class="card">
        <div class="card-title">Register Story Flag &amp; Route</div>
        <form id="form-flag" class="form-row">
          <input class="input" name="flag_key" placeholder="flag_key (e.g. kintsugi_oath)" required />
          <button class="btn primary" type="submit">Register Flag</button>
        </form>
        <div class="flex-wrap mb-12">
          ${story.story_flags.map((f) => `<span class="pill">${esc(f.flag_key)} (${esc(f.flag_type)})</span>`).join("") || '<span class="muted">No story flags declared yet.</span>'}
        </div>
        <form id="form-route" class="form-row">
          <input class="input" name="route_id" placeholder="route_id (e.g. route_golden_seam)" required />
          <input class="input" name="name" placeholder="Route Name" required />
          <button class="btn teal" type="submit" style="grid-column:span 2">Create Route</button>
        </form>
        <div class="flex-wrap">
          ${story.routes.map((r) => `<span class="pill canon">${esc(r.route_id)} · ${esc(r.name)}</span>`).join("")}
        </div>
      </div>

      <div class="card">
        <div class="card-title">Add Branching Choice (Persistent Flags &amp; Consequences)</div>
        <form id="form-choice" class="form-stack">
          <div class="form-row">
            <select class="select" name="scene_id" required>
              ${scenes.map((s) => `<option value="${esc(s.scene_id)}">${esc(s.title)} (${esc(s.scene_id)})</option>`).join("")}
            </select>
            <select class="select" name="next_scene_id">
              <option value="">Next Scene (Optional / End)</option>
              ${scenes.map((s) => `<option value="${esc(s.scene_id)}">${esc(s.title)} (${esc(s.scene_id)})</option>`).join("")}
            </select>
          </div>
          <input class="input" name="prompt_text" placeholder="Choice Prompt Text" required />
          <div class="form-row">
            <input class="input mono" name="flags_json" placeholder='Flags JSON e.g. {"kintsugi_oath":true}' value="{}" />
            <input class="input mono" name="rel_json" placeholder='Rel JSON e.g. {"char_borin":10}' value="{}" />
          </div>
          <button class="btn primary" type="submit" ${scenes.length ? "" : "disabled"}>Add Choice</button>
        </form>
      </div>
    </div>

    <div class="card">
      <div class="card-title">
        <span>Interactive VN Branching Simulator</span>
        <div class="flex-wrap">
          <select id="sim-start-scene" class="select" style="width:auto">
            ${scenes.map((s) => `<option value="${esc(s.scene_id)}" ${state.simStartSceneId === s.scene_id ? "selected" : ""}>${esc(s.title)} (${esc(s.scene_id)})</option>`).join("")}
          </select>
          <button class="btn teal" id="btn-sim-start" ${scenes.length ? "" : "disabled"}>Start Playthrough</button>
        </div>
      </div>
      ${sim ? `
        <div class="grid-2">
          <div class="card" style="background:#0a0f18">
            <div class="card-title">Current Scene: ${esc(sim.current_scene.title)}</div>
            <p class="muted" style="font-style:italic">${esc(sim.current_scene.narration || "")}</p>
            ${sim.current_scene.dialogues.map((d) => `<p><strong>${esc(d.character_id || d.speaker_type)}:</strong> ${esc(d.text)}</p>`).join("")}
            <div class="flex-wrap mt-10">
              ${sim.current_scene.choices.length
                ? sim.current_scene.choices.map((c) => `<button class="btn primary" data-sim-choice="${esc(c.choice_id)}">${esc(c.prompt_text)}</button>`).join("")
                : sim.current_scene.next_scene_id
                  ? `<button class="btn teal" data-sim-choice="__next__:${esc(sim.current_scene.next_scene_id)}">Continue → ${esc(sim.current_scene.next_scene_id)}</button>`
                  : '<span class="muted">End of branch (no outgoing choices).</span>'}
            </div>
          </div>
          <div class="card" style="background:#0a0f18">
            <div class="card-title">Persistent Runtime State</div>
            <div class="mono" style="font-size:11.5px;white-space:pre-wrap">Flags: ${esc(JSON.stringify(sim.flags, null, 2))}\nRelationships: ${esc(JSON.stringify(sim.relationships))}\nActive Route: ${esc(sim.active_route_id || "None")}\nUnlocked Endings: ${esc(sim.endings.filter((e) => e.unlocked).map((e) => e.title).join(", ") || "None")}</div>
          </div>
        </div>
      ` : '<div class="muted">Select a starting scene and click Start Playthrough to test conditional dialogue, persistent flags, and endings.</div>'}
    </div>
  `;

  document.getElementById("form-flag").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    await api("/api/story/flags", { method: "POST", body: JSON.stringify({ flag_key: fd.get("flag_key") }) });
    showToast("Story Flag registered.");
    loadAndRenderView();
  });
  document.getElementById("form-route").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    await api("/api/story/routes", { method: "POST", body: JSON.stringify(Object.fromEntries(fd)) });
    showToast("Route saved.");
    loadAndRenderView();
  });
  document.getElementById("form-choice").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const sc = scenes.find((s) => s.scene_id === fd.get("scene_id"));
    await api("/api/story/choices", {
      method: "POST",
      body: JSON.stringify({
        scene_id: fd.get("scene_id"),
        choice_order: (sc?.choices?.length || 0) + 1,
        prompt_text: fd.get("prompt_text"),
        next_scene_id: fd.get("next_scene_id") || null,
        flags_delta: JSON.parse(fd.get("flags_json") || "{}"),
        relationship_deltas: JSON.parse(fd.get("rel_json") || "{}"),
      }),
    });
    showToast("Branching choice added.");
    loadAndRenderView();
  });
  const btnSim = document.getElementById("btn-sim-start");
  if (btnSim) {
    btnSim.addEventListener("click", async () => {
      state.simStartSceneId = document.getElementById("sim-start-scene").value;
      state.simChoiceIds = [];
      state.simResult = await api("/api/vn/simulate", {
        method: "POST",
        body: JSON.stringify({ start_scene_id: state.simStartSceneId, choice_ids: [] }),
      });
      renderVnDesigner(root);
    });
  }
  root.querySelectorAll("[data-sim-choice]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      state.simChoiceIds.push(btn.dataset.simChoice);
      state.simResult = await api("/api/vn/simulate", {
        method: "POST",
        body: JSON.stringify({ start_scene_id: state.simStartSceneId, choice_ids: state.simChoiceIds }),
      });
      renderVnDesigner(root);
    });
  });
}

function renderQuestsAchievements(root) {
  const qd = state.questsData;
  const ad = state.achievementsData;

  root.innerHTML = `
    <div class="grid-2">
      <div class="card">
        <div class="card-title">Quests (${qd.quests.length}) · 8 Narrative Types</div>
        <form id="form-quest" class="form-stack mb-12">
          <div class="form-row">
            <input class="input" name="title" placeholder="Quest Title" required />
            <select class="select" name="quest_type">
              <option value="main">main</option><option value="side">side</option>
              <option value="character">character</option><option value="exploration">exploration</option>
              <option value="investigation">investigation</option><option value="hidden">hidden</option>
              <option value="collection">collection</option><option value="special">special</option>
            </select>
          </div>
          <input class="input" name="narrative_context" placeholder="Narrative context & stakes" />
          <input class="input mono" name="requirements" placeholder="Requirements comma-sep (e.g. quest:qst_1, flag:kintsugi_oath==true)" />
          <button class="btn primary" type="submit">Create Quest (DRAFT)</button>
        </form>
        <div class="list-scroll" style="max-height:320px">
          ${qd.quests.map((q) => `
            <div class="row-item">
              <div><strong>${esc(q.title)}</strong><div class="muted mono" style="font-size:10.5px">${esc(q.quest_id)}</div></div>
              <span class="pill">${esc(q.quest_type)}</span>
            </div>
          `).join("") || '<div class="muted">No quests registered yet.</div>'}
        </div>
      </div>

      <div class="card">
        <div class="card-title">Achievements (${ad.achievements.length}) · 7 Types &amp; Chains</div>
        <form id="form-ach" class="form-stack mb-12">
          <div class="form-row">
            <input class="input" name="name" placeholder="Achievement Name" required />
            <select class="select" name="achievement_type">
              <option value="story">story</option><option value="character">character</option>
              <option value="relationship">relationship</option><option value="exploration">exploration</option>
              <option value="hidden">hidden</option><option value="completionist">completionist</option>
              <option value="special">special</option>
            </select>
          </div>
          <input class="input" name="description" placeholder="Unlock description" required />
          <div class="form-row">
            <input class="input mono" name="unlock_conditions" placeholder="Conditions (e.g. flag:kintsugi_oath==true)" />
            <select class="select" name="rarity">
              <option value="common">common</option><option value="uncommon">uncommon</option>
              <option value="rare">rare</option><option value="epic">epic</option>
              <option value="legendary">legendary</option><option value="mythic">mythic</option>
            </select>
          </div>
          <button class="btn teal" type="submit">Create Achievement (DRAFT)</button>
        </form>
        <div class="list-scroll" style="max-height:320px">
          ${ad.achievements.map((a) => `
            <div class="row-item">
              <div><strong>${esc(a.name)}</strong><div class="muted" style="font-size:11px">${esc(a.description)}</div></div>
              <span class="pill proposed">${esc(a.rarity)}</span>
            </div>
          `).join("") || '<div class="muted">No achievements registered yet.</div>'}
        </div>
      </div>
    </div>
  `;

  document.getElementById("form-quest").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const reqs = String(fd.get("requirements") || "").split(",").map((s) => s.trim()).filter(Boolean);
    await api("/api/quests", {
      method: "POST",
      body: JSON.stringify({
        title: fd.get("title"),
        quest_type: fd.get("quest_type"),
        narrative_context: fd.get("narrative_context"),
        requirements: reqs,
      }),
    });
    showToast("Quest saved.");
    loadAndRenderView();
  });

  document.getElementById("form-ach").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const conds = String(fd.get("unlock_conditions") || "").split(",").map((s) => s.trim()).filter(Boolean);
    await api("/api/achievements", {
      method: "POST",
      body: JSON.stringify({
        name: fd.get("name"),
        description: fd.get("description"),
        achievement_type: fd.get("achievement_type"),
        rarity: fd.get("rarity"),
        unlock_conditions: conds,
        is_hidden: fd.get("achievement_type") === "hidden",
      }),
    });
    showToast("Achievement saved.");
    loadAndRenderView();
  });
}

function renderAgentControl(root) {
  const ad = state.agentsData;

  root.innerHTML = `
    <div class="card mb-12">
      <div class="card-title">Game Director Delegation Runner (9-Agent Pipeline → Isolated Drafts)</div>
      <form id="form-brief" class="form-row">
        <input class="input" name="brief" placeholder="Creative Direction Brief (e.g. Act II: Siege of Cinder-Rim Outpost)" required />
        <div style="display:flex;gap:8px">
          <input class="input" name="focus" placeholder="Lore focus keyword (e.g. Unit-00)" />
          <button class="btn primary" type="submit" style="white-space:nowrap">Run 9-Agent Pipeline</button>
        </div>
      </form>
    </div>

    <div class="grid-3 mb-12">
      ${ad.agents.map((a) => `
        <div class="card">
          <div class="flex-between mb-12">
            <strong style="color:#e0b86b">${esc(a.code)}. ${esc(a.display_name)}</strong>
            <span class="pill ${a.skill_installed ? "approved" : "error"}">${a.skill_installed ? "SKILL READY" : "NO SKILL"}</span>
          </div>
          <div class="muted mono" style="font-size:10.5px;margin-bottom:6px">${esc(a.skill_path)}</div>
          <p style="font-size:11.5px;margin:0 0 8px">${esc(a.responsibilities[0])}</p>
          <div class="flex-wrap">
            <span class="pill error">APPROVE CANON: NO</span>
            <span class="pill error">DIRECT VAULT WRITE: NO</span>
          </div>
        </div>
      `).join("")}
    </div>

    <div class="card">
      <div class="card-title">Recent Multi-Agent Draft Runs (data/drafts/)</div>
      <div class="list-scroll" style="max-height:180px">
        ${ad.recent_runs.map((r) => `<div class="row-item"><span class="mono">${esc(r.name)}</span><span class="muted mono">${r.size_bytes} bytes</span></div>`).join("") || '<div class="muted">No pipeline runs yet.</div>'}
      </div>
    </div>
  `;

  document.getElementById("form-brief").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const res = await api("/api/agents/plan-brief", {
      method: "POST",
      body: JSON.stringify({ brief: fd.get("brief"), focus: fd.get("focus") || null }),
    });
    showToast(`Pipeline ${res.run_id} completed (${res.outputs_validated}/9 agents). Awaiting Creative Director review.`);
    loadAndRenderView();
  });
}

function renderApprovalCenter(root) {
  const sel = state.proposals.find((p) => p.proposal_id === state.selectedProposalId) || state.proposals[0] || null;

  root.innerHTML = `
    <div class="split-main">
      <div class="form-stack">
        <div class="card">
          <div class="card-title">Proposals Queue (${state.proposals.length})</div>
          <div class="list-scroll" style="max-height:280px">
            ${state.proposals.map((p) => `
              <div class="row-item ${sel && sel.proposal_id === p.proposal_id ? "selected" : ""}" data-pid="${esc(p.proposal_id)}">
                <div>
                  <div><strong>${esc(p.title)}</strong></div>
                  <div class="muted mono" style="font-size:10.5px">${esc(p.target_path || p.target_kind)} · v${p.version_number}</div>
                </div>
                <span class="pill ${pillClass(p.status)}">${esc(p.status)}</span>
              </div>
            `).join("") || '<div class="muted">No proposals yet. Create a test proposal below.</div>'}
          </div>
        </div>

        <div class="card">
          <div class="card-title">Create New Vault / Story Proposal (Safe Draft Only)</div>
          <form id="form-prop" class="form-stack">
            <input class="input" name="title" placeholder="Proposal Title" required />
            <div class="form-row">
              <select class="select" name="target_kind">
                <option value="studio_entity">studio_entity (Safe Studio DB)</option>
                <option value="vault_note">vault_note (Requires Approval + Backup)</option>
              </select>
              <input class="input" name="target_path" placeholder="Target Vault path (e.g. wiki/syntheses/Note.md)" />
            </div>
            <textarea class="textarea" name="proposed_content" placeholder="Proposed Markdown or JSON content..." required></textarea>
            <button class="btn primary" type="submit">Validate &amp; Submit to Approval Center</button>
          </form>
        </div>
      </div>

      <div class="card">
        <div class="card-title">Creative Director Review &amp; Diff Viewer</div>
        ${sel ? `
          <div class="flex-between mb-12">
            <div>
              <strong style="font-size:14px">${esc(sel.title)}</strong>
              <div class="muted mono" style="font-size:10.5px">${esc(sel.proposal_id)} · Author: ${esc(sel.author_agent)}</div>
            </div>
            <span class="pill ${pillClass(sel.status)}">${esc(sel.status)}</span>
          </div>
          <div class="muted mono mb-12" style="font-size:10.5px">
            Target: ${esc(sel.target_path || sel.target_kind)}<br/>
            Target SHA-256 @ Review: ${esc(sel.target_sha256_at_review || "N/A")}<br/>
            Source SHA-256: ${esc(sel.source_sha256 || "N/A")}
          </div>
          <div class="diff-box mb-12">${renderDiffHtml(sel.diff_preview || sel.proposed_content)}</div>
          <input id="review-notes" class="input mb-12" placeholder="Creative Director review notes / rejection reason..." />
          <div class="flex-wrap">
            <button class="btn teal" data-decision="APPROVED">Approve</button>
            <button class="btn" data-decision="REVISION_REQUESTED">Request Revision</button>
            <button class="btn danger" data-decision="REJECTED">Reject</button>
            ${sel.status === "APPROVED" ? `<button class="btn primary" id="btn-apply-prop">Backup &amp; Apply to Target</button>` : ""}
            ${sel.status === "APPLIED" ? `<button class="btn danger" id="btn-rollback-prop">Rollback Backup</button>` : ""}
          </div>
        ` : '<div class="muted">Select a proposal on the left to inspect its diff and hash bindings.</div>'}
      </div>
    </div>
  `;

  root.querySelectorAll("[data-pid]").forEach((row) => {
    row.addEventListener("click", () => {
      state.selectedProposalId = row.dataset.pid;
      renderApprovalCenter(root);
    });
  });

  document.getElementById("form-prop").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const created = await api("/api/proposals", {
      method: "POST",
      body: JSON.stringify({
        title: fd.get("title"),
        target_kind: fd.get("target_kind"),
        target_path: fd.get("target_path") || null,
        proposed_content: fd.get("proposed_content"),
      }),
    });
    state.selectedProposalId = created.proposal_id;
    showToast(`Proposal ${created.proposal_id} submitted (${created.status}).`);
    loadAndRenderView();
  });

  root.querySelectorAll("[data-decision]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const notes = document.getElementById("review-notes").value;
      await api(`/api/proposals/${sel.proposal_id}/review`, {
        method: "POST",
        body: JSON.stringify({ decision: btn.dataset.decision, reviewer: "Creative Director", notes }),
      });
      showToast(`Proposal marked ${btn.dataset.decision}.`);
      loadAndRenderView();
    });
  });

  const applyBtn = document.getElementById("btn-apply-prop");
  if (applyBtn) {
    applyBtn.addEventListener("click", async () => {
      await api(`/api/proposals/${sel.proposal_id}/apply`, { method: "POST" });
      showToast("Proposal backed up, applied & SHA-256 verified!");
      loadAndRenderView();
    });
  }
  const rbBtn = document.getElementById("btn-rollback-prop");
  if (rbBtn) {
    rbBtn.addEventListener("click", async () => {
      await api(`/api/proposals/${sel.proposal_id}/rollback`, { method: "POST" });
      showToast("Proposal rolled back to exact backup!");
      loadAndRenderView();
    });
  }
}

function renderKnowledgeSync(root) {
  const s = state.syncData;
  root.innerHTML = `
    <div class="grid-2 mb-12">
      <div class="card">
        <div class="card-title">Obsidian Vault Connection</div>
        <div class="mono" style="line-height:1.8">
          Path: <strong>${esc(s.vault.vault_path)}</strong><br/>
          Exists: <span class="pill ${s.vault.exists ? "approved" : "error"}">${s.vault.exists}</span>
          .obsidian: <span class="pill ${s.vault.has_obsidian_dir ? "approved" : "proposed"}">${s.vault.has_obsidian_dir}</span>
          Access: <span class="pill canon">${s.vault.read_only ? "READ-ONLY" : "RW"}</span>
        </div>
        <button class="btn teal mt-10" id="btn-sync-now">Run Incremental Read-Only Sync</button>
      </div>
      <div class="card">
        <div class="card-title">Duplicate Entity Clusters (${s.duplicates.length})</div>
        <div class="list-scroll" style="max-height:160px">
          ${s.duplicates.length
            ? s.duplicates.map((d) => `<div class="row-item"><span>${esc(d.entity_type)}:${esc(d.normalized_key)}</span><span class="pill error">${d.entities.length} notes</span></div>`).join("")
            : '<div class="muted">Zero duplicate entities detected across Vault.</div>'}
        </div>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">Sync History</div>
        <div class="list-scroll">
          ${s.runs.map((r) => `
            <div class="row-item">
              <div>
                <strong class="mono">${esc(r.sync_id)}</strong>
                <div class="muted mono" style="font-size:10.5px">Scanned ${r.files_scanned} · +${r.files_added} / ~${r.files_modified} / -${r.files_removed} / =${r.files_unchanged}</div>
              </div>
              <span class="pill ${pillClass(r.status)}">${esc(r.status)}</span>
            </div>
          `).join("")}
        </div>
      </div>
      <div class="card">
        <div class="card-title">Immutable Audit Log</div>
        <div class="list-scroll">
          ${s.audits.map((a) => `
            <div class="row-item">
              <div><strong class="mono">${esc(a.action)}</strong> <span class="muted">by ${esc(a.actor)}</span></div>
              <span class="muted mono" style="font-size:10.5px">${esc(a.timestamp)}</span>
            </div>
          `).join("")}
        </div>
      </div>
    </div>
  `;

  document.getElementById("btn-sync-now").addEventListener("click", async () => {
    const r = await api("/api/sync", { method: "POST" });
    showToast(`Vault synced: ${r.files_scanned} files (+${r.files_added} ~${r.files_modified} -${r.files_removed}).`);
    loadAndRenderView();
  });
}

// Wire top navigation & global quick buttons
document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => switchView(btn.dataset.view));
});

document.getElementById("btn-top-sync").addEventListener("click", async () => {
  const r = await api("/api/sync", { method: "POST" });
  showToast(`Read-only sync complete: ${r.files_scanned} notes (${r.parse_errors.length} errors).`);
  loadAndRenderView();
});

document.getElementById("btn-top-validate").addEventListener("click", async () => {
  const r = await api("/api/validate", { method: "POST" });
  showToast(`Continuity Audit: ${r.passed ? "PASSED" : "FAILED"} (${r.error_count}E / ${r.warning_count}W / ${r.info_count}I)`, !r.passed);
  loadAndRenderView();
});

loadAndRenderView();
