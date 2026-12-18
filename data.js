// santOS content layer — all portfolio information lives here. app.js only renders it.
// Sourced from portfolio-content/*.md (which was extracted from the project docs + resume).
window.santOS = {
  name: "Mule Mohan Venkata Santosh Reddy",
  short: "Santosh Reddy",
  initials: "SR",
  handle: "santosh",
  headline: "CSE Student | Software Developer",
  role: "CSE Undergrad · Systems & Backend Engineer",
  tagline: "I build systems that keep working when parts of them fail — databases, file systems, network protocols, and the apps that run on top.",
  college: "IIIT Hyderabad",
  collegeFull: "International Institute of Information Technology, Hyderabad",
  degree: "B.Tech, Computer Science and Engineering",
  degreeShort: "B.Tech CSE",
  batch: "2024 – 2028",
  batchStart: "2024-08-01", // used to compute the current academic year
  batchEnd: "2028-05-31",
  cgpa: "7.92",
  cgpaScale: 10,
  cgpaAsOf: "Dec 2026",
  // Optional — leave "" to hide. Shown in the hero kicker and Contact window when set,
  // e.g. "Open to internships · Summer 2027".
  availability: "",
  // Public URL of the deployed site, e.g. "https://santosh.dev" — used for canonical/og tags (see index.html).
  siteUrl: "",
  location: "Hyderabad, India",
  email: "reddy.mule@students.iiit.ac.in",
  github: "https://github.com/santhoshmstr143",
  linkedin: "https://www.linkedin.com/in/mohan-venkata-santosh-reddy-340715381",
  // Put the PDF at resume.pdf (next to index.html). The UI checks it exists (when served over http) before downloading.
  resume: "resume.pdf",
  intro:
    "I like building things from the socket up — a sharded, replicated document database, a distributed file system, a reliable transport protocol over UDP and a Unix shell in C. I also ship full-stack apps and retrieval-augmented LLM systems.",
  interests: ["Distributed systems", "Systems programming", "Computer networks", "Backend engineering", "LLM retrieval (RAG)", "Edge ML / IoT"],

  coursework: ["Data Structures & Algorithms", "Operating Systems", "Computer Networks", "DBMS", "Algorithm Design & Analysis", "Computer Organization", "Probability & Statistics", "Automata Theory", "Machine Learning", "Discrete Mathematics"],
  achievements: [
    ["JEE Advanced 2024", "AIR 1130", "of 180K+ candidates"],
    ["JEE Main 2024", "AIR 705", ""],
    ["TS EAPCET 2024", "Rank 78", ""],
    ["AP EAPCET 2024", "Rank 239", ""],
  ],
  experience: {
    id: "cosmic3d",
    title: "Cosmic3D", role: "Frontend & Backend Developer", when: "Jan – Apr 2026",
    type: "", // optional: "Internship", "Contract", "Club project"… — hidden when empty
    link: "", // optional: company / product URL — hidden when empty
    stack: ["React", "TypeScript", "Node.js", "Three.js", "Capacitor"],
    points: [
      "Integrated CuraEngine/Slic3r behind a Node/Express backend, mapping 60+ slicing parameters and streaming real-time progress to a React/TS frontend.",
      "Built STL/G-code 3D visualization in Three.js with backend extraction of filament, layer count and print-time metadata.",
      "Shipped Web + Android from a single Vite codebase using Capacitor.",
    ],
  },

  // Skill explorer. Each skill lists the ids of projects (or "cosmic3d" for the experience) that use it.
  // An empty list means the skill is on the resume but no project here demonstrates it.
  skillGroups: {
    "Programming Languages": [
      ["C", ["dfs", "shell", "sham"]], ["Python", ["docstore", "rag", "esw"]], ["JavaScript", ["felicity"]],
      ["TypeScript", ["cosmic3d"]], ["SQL", ["rag"]], ["C++", []], ["Bash", []],
    ],
    "Backend Development": [
      ["FastAPI", ["docstore", "rag"]], ["Node.js", ["felicity", "cosmic3d"]], ["Express", ["felicity", "cosmic3d"]],
      ["REST APIs", ["docstore", "felicity", "rag"]], ["JWT auth", ["felicity"]], ["asyncio", ["docstore"]], ["NDJSON streaming", ["rag"]],
    ],
    "Frontend Development": [
      ["React", ["felicity", "rag", "esw", "cosmic3d"]], ["Vite", ["felicity", "rag", "cosmic3d"]], ["Three.js", ["cosmic3d"]],
      ["Recharts", ["esw"]], ["Capacitor", ["cosmic3d"]],
    ],
    "Systems Programming": [
      ["POSIX API", ["shell", "dfs", "sham"]], ["pthreads", ["dfs"]], ["TCP sockets", ["dfs"]], ["UDP sockets", ["sham"]],
      ["select() I/O multiplexing", ["sham"]], ["fork / exec", ["shell"]], ["Signals", ["shell"]], ["Pipes & redirection", ["shell"]],
    ],
    "Distributed Systems": [
      ["Sharding", ["docstore"]], ["Synchronous replication", ["docstore"]], ["Failover & fencing", ["docstore"]],
      ["Write-ahead logging", ["docstore"]], ["Live data migration", ["docstore"]], ["Control/data plane split", ["dfs"]],
      ["Concurrency control & locking", ["dfs", "docstore"]],
    ],
    "Databases": [
      ["MongoDB", ["felicity"]], ["PostgreSQL", ["rag"]], ["Supabase", ["esw"]], ["Custom WAL storage engine", ["docstore"]],
    ],
    "AI / ML": [
      ["RAG", ["rag"]], ["FAISS", ["rag"]], ["BM25", ["rag"]], ["Sentence Transformers", ["rag"]], ["Cross-Encoder reranking", ["rag"]],
      ["Gemini API", ["rag"]], ["PyTorch", ["esw"]], ["OpenCV", ["esw"]],
    ],
    "Developer Tools": [
      ["Git", ["docstore", "dfs", "felicity", "rag", "shell", "sham"]], ["Docker", ["docstore"]], ["Make / gcc", ["dfs", "shell", "sham"]],
      ["pytest", ["docstore"]], ["Expect / Tcl", ["shell"]], ["Linux", ["shell", "dfs", "sham"]], ["Vercel", ["felicity"]], ["Render", ["felicity"]],
    ],
  },

  categories: ["Distributed Systems", "Systems", "Networking", "Full-Stack", "AI / ML", "IoT"],

  /* Architecture diagrams: nodes are boxes in a 640×280 viewBox (x,y = centre).
     Edges are [from, to, label?]. `info` is shown when a node is clicked. All from the project docs. */
  projects: [
    {
      id: "docstore", short: "Sharded-Docstore", code: "PRJ-001", featured: true, flagship: true, name: "Sharded-Docstore",
      category: "Distributed Systems", tag: "Distributed Database",
      line: "A MongoDB-inspired distributed JSON document database with sharding, synchronous replication and automatic failover.",
      problem: "Store data across machines without losing acknowledged writes when a node crashes — and rebalance data while the database stays online.",
      stack: ["Python 3.11", "asyncio", "FastAPI", "Docker", "pytest"],
      context: "Team of 3 · course project",
      myPart: "",
      features: [
        "Range-based sharding over 3 shards; router targets one shard or fans out and merges",
        "Write acknowledged only after fsync to both primary and follower WAL",
        "Coordinator fences failed primaries (terms + leases) and promotes followers — no acked write lost",
        "Live key-range migration: snapshot → catch-up → short pause → verified cutover",
        "Filter queries ($eq/$gt/$in/$and/$or), idempotent writes, follower reads with lag reporting",
      ],
      stats: [["522", "tests passed (1 opt-in skipped)"], ["80%", "branch coverage"], ["3", "shards × 2 replicas"]],
      github: "https://github.com/santhoshmstr143/Sharded-Docstore",
      screenshots: [],
      arch: {
        nodes: [
          { id: "client", x: 320, y: 34, label: "Clients", sub: "CLI · Python SDK · curl", info: "Clients talk HTTP to the router with an API key. Every write carries a request_id, so retries are idempotent." },
          { id: "router", x: 320, y: 124, label: "Router", sub: "route by doc_id · fan-out", info: "Sends doc_id lookups to exactly one shard; other queries fan out to all shards and the router merges, sorts and paginates the results." },
          { id: "coord", x: 538, y: 34, label: "Coordinator", sub: "health · failover · migration", info: "Watches the cluster. On primary failure it fences the old primary (terms + leases) and promotes the follower. Also drives live key-range migration." },
          { id: "s1", x: 110, y: 236, label: "Shard 1", sub: "", shard: true, info: "Owns a contiguous doc_id range. Primary + follower; a write is acked only after fsync to both write-ahead logs." },
          { id: "s2", x: 320, y: 236, label: "Shard 2", sub: "", shard: true, info: "Owns a contiguous doc_id range. Primary + follower; a write is acked only after fsync to both write-ahead logs." },
          { id: "s3", x: 530, y: 236, label: "Shard 3", sub: "", shard: true, info: "Owns a contiguous doc_id range. Primary + follower; a write is acked only after fsync to both write-ahead logs." },
        ],
        edges: [["client", "router", "HTTP + API key"], ["router", "s1"], ["router", "s2"], ["router", "s3"], ["coord", "router"], ["coord", "s3", "HMAC-signed RPC"]],
      },
    },
    {
      id: "dfs", short: "LangOS DFS", code: "PRJ-002", featured: true, name: "LangOS Distributed File System",
      category: "Distributed Systems", tag: "Systems · C",
      line: "A distributed file system in C with a naming server, storage servers and sentence-level concurrent editing.",
      problem: "Let many clients read and write shared files simultaneously without the coordinator becoming a data bottleneck.",
      stack: ["C", "TCP sockets", "pthreads", "Trie", "LRU cache"],
      context: "Course project · Operating Systems & Networks",
      myPart: "",
      features: [
        "Control/data plane split — clients get coordinates from the naming server, then talk to storage directly",
        "Sentence-level write locks so multiple users can edit one file at once",
        "Trie + 50-entry LRU cache for file lookup; least-loaded file placement",
        "Owner-based ACLs, UNDO, up to 20 checkpoints per file, STREAM, EXEC, logical folders",
      ],
      stats: [["50", "entry LRU name cache"], ["100", "max clients"], ["20", "checkpoints per file"]],
      github: "https://github.com/santhoshmstr143/OSN-Distributed_File_System",
      screenshots: [],
      arch: {
        nodes: [
          { id: "client", x: 110, y: 140, label: "Client", sub: "interactive terminal", info: "Asks the naming server where a file lives, then opens a direct TCP connection to that storage server for READ / WRITE / STREAM." },
          { id: "nm", x: 440, y: 40, label: "Naming Server", sub: "metadata · ACL · Trie + LRU", info: "Holds file metadata and access lists. Resolves names via a 50-entry LRU cache backed by a Trie, and places new files on the least-loaded storage server." },
          { id: "ss1", x: 340, y: 236, label: "Storage Server 1", sub: "files · sentence locks", info: "Stores file contents, sentence-level locks, UNDO backups and checkpoints." },
          { id: "ss2", x: 540, y: 236, label: "Storage Server 2", sub: "files · sentence locks", info: "Same role as Storage Server 1; files are spread across servers by load." },
        ],
        edges: [["client", "nm", "1 · lookup"], ["client", "ss1", "2 · direct I/O"], ["nm", "ss1", "register"], ["nm", "ss2", "register"]],
      },
    },
    {
      id: "felicity", short: "Felicity EMS", code: "PRJ-003", featured: true, name: "Felicity Event Management System",
      category: "Full-Stack", tag: "Full-Stack · MERN",
      line: "Role-based event platform for IIIT's Felicity fest — registrations, QR tickets, merch payments and attendance.",
      problem: "Replace scattered forms and WhatsApp groups with one platform where clubs run events and participants register and check in.",
      stack: ["MongoDB Atlas", "Express", "React", "Node.js", "JWT", "Nodemailer", "html5-qrcode"],
      context: "",
      myPart: "",
      features: [
        "Participant / Organizer / Admin roles with JWT and server-side role guards",
        "Merch payment-proof approval workflow; QR ticket issued and emailed only on approval",
        "Camera QR attendance with duplicate-scan rejection, manual override, audit log and CSV export",
        "Per-event discussion forum, aggregation-pipeline analytics, Discord webhook announcements",
      ],
      stats: [["3", "user roles"], ["5 min", "event-status updater interval"]],
      github: "https://github.com/santhoshmstr143/Felicity",
      live: "https://felicity-ems-mstr.vercel.app",
      screenshots: [{ src: "img/felicity.png", alt: "Felicity EMS sign-in page", caption: "Sign-in screen of the live deployment (Vercel)" }],
      arch: {
        nodes: [
          { id: "spa", x: 100, y: 60, label: "React SPA", sub: "Vite · hosted on Vercel", info: "Role-based routes for participants, organizers and admins. Axios interceptor attaches the JWT to every request. Uses html5-qrcode for camera scanning." },
          { id: "api", x: 320, y: 60, label: "Express API", sub: "Render · JWT guards", info: "REST API with role guards on the server. Handles registrations, merch approvals, attendance, forum and analytics." },
          { id: "db", x: 540, y: 60, label: "MongoDB Atlas", sub: "Mongoose models", info: "Events, users and registrations. Analytics computed with aggregation pipelines; attendance kept as an audit log." },
          { id: "mail", x: 220, y: 220, label: "Nodemailer", sub: "QR ticket emails", info: "Sends the QR ticket by email — for merchandise, only after the organizer approves the payment proof." },
          { id: "discord", x: 440, y: 220, label: "Discord webhook", sub: "event announcements", info: "Optional per-organizer webhook posted when an event is published." },
        ],
        edges: [["spa", "api", "HTTPS + Bearer JWT"], ["api", "db"], ["api", "mail"], ["api", "discord"]],
      },
    },
    {
      id: "rag", short: "Research RAG", code: "PRJ-004", featured: true, name: "Research RAG Platform",
      category: "AI / ML", tag: "AI · Retrieval",
      line: "Upload PDFs and ask questions — hybrid search, cross-encoder reranking and streamed, cited answers.",
      problem: "LLMs hallucinate on specific documents; this answers only from retrieved passages and cites the source chunk.",
      stack: ["FastAPI", "FAISS", "BM25", "Sentence Transformers", "Cross-Encoder", "Gemini 2.5 Flash", "PostgreSQL", "React"],
      context: "",
      myPart: "",
      features: [
        "Hybrid retrieval: FAISS semantic + BM25 lexical, merged then reranked by a cross-encoder",
        "Incremental ingest — uploaded PDFs are searchable immediately, no full reindex",
        "Token-by-token NDJSON streaming with paper + chunk citations",
        "Filter questions to selected papers; sessions, papers and chunks in PostgreSQL",
      ],
      stats: [["12", "lecture PDFs indexed"], ["500 / 100", "chunk size / overlap (chars)"]],
      github: "https://github.com/santhoshmstr143/research-rag-platform",
      screenshots: [],
      arch: {
        nodes: [
          { id: "pdf", x: 80, y: 50, label: "PDF upload", sub: "from the browser", info: "PDFs uploaded in the React UI are ingested immediately — no full reindex." },
          { id: "chunk", x: 245, y: 50, label: "PyMuPDF + chunker", sub: "500 / 100 chars", info: "Text extracted with PyMuPDF and split with recursive character chunking." },
          { id: "emb", x: 410, y: 50, label: "Embeddings", sub: "all-MiniLM-L6-v2", info: "Sentence Transformers embeddings appended to the FAISS index; chunk metadata stored in PostgreSQL." },
          { id: "faiss", x: 560, y: 50, label: "FAISS index", sub: "+ BM25 corpus", info: "Vector index for semantic search, alongside a BM25 index for keyword search." },
          { id: "q", x: 72, y: 220, label: "Question", sub: "paper filter", info: "The user's question, optionally restricted to selected papers." },
          { id: "hyb", x: 232, y: 220, label: "Hybrid retrieval", sub: "FAISS ∪ BM25", info: "Semantic and lexical candidates are merged." },
          { id: "rr", x: 398, y: 220, label: "Cross-Encoder", sub: "MiniLM rerank", info: "Reranks merged candidates before the prompt is built." },
          { id: "llm", x: 560, y: 220, label: "Gemini 2.5 Flash", sub: "token stream", info: "Answers only from the retrieved chunks; tokens stream to the UI with paper + chunk citations." },
        ],
        edges: [["pdf", "chunk"], ["chunk", "emb"], ["emb", "faiss"], ["q", "hyb"], ["faiss", "hyb"], ["hyb", "rr"], ["rr", "llm"]],
      },
    },
    {
      id: "esw", short: "Ride Safety", code: "PRJ-005", featured: true, name: "Ride Safety Analysis System",
      category: "IoT", tag: "IoT · Edge ML",
      line: "A Raspberry Pi rig on a two-wheeler that detects riding events and potholes in real time and streams a safety score to a web dashboard.",
      problem: "Riders get no real-time feedback about aggressive riding or bad road conditions.",
      stack: ["Raspberry Pi 4", "MPU6050", "GPS", "Pi Camera", "PyTorch", "OpenCV", "Supabase", "React"],
      context: "Team of 4 · Embedded Systems Workshop",
      myPart: "",
      features: [
        "104 Hz IMU sampling; bidirectional LSTM classifies riding events",
        "ResNet-18 pothole detection from the Pi camera",
        "0–10 safety score across 5 dimensions",
        "Website starts/stops rides on the Pi via Supabase; live dashboard under 2 s latency",
      ],
      stats: [["104 Hz", "IMU sampling"], ["81%", "LSTM val. acc."], ["85%", "pothole acc."]],
      github: "https://github.com/santhoshmstr143/ESW-Two_Wheeler_Detection",
      live: "https://rider9600.github.io/Safety-index/",
      liveNote: "dashboard hosted on a team member's GitHub Pages",
      screenshots: [{ src: "img/esw.png", alt: "SafeTrac dashboard rider selection screen", caption: "Rider-selection screen of the live dashboard" }],
      arch: {
        nodes: [
          { id: "imu", x: 90, y: 44, label: "MPU6050 IMU", sub: "104 Hz", info: "6-axis accelerometer + gyroscope over I2C, sampled at 104 Hz." },
          { id: "gps", x: 90, y: 140, label: "GPS module", sub: "UART", info: "Speed and location tracking." },
          { id: "cam", x: 90, y: 236, label: "Pi Camera v3", sub: "road frames", info: "Frames for pothole detection." },
          { id: "pi", x: 290, y: 140, label: "Raspberry Pi 4", sub: "Bi-LSTM · ResNet-18", info: "Runs event detection (bidirectional LSTM over 40-sample windows) and pothole detection (ResNet-18) on the device, and computes the safety score." },
          { id: "sb", x: 450, y: 140, label: "Supabase", sub: "Postgres · realtime", info: "Carries START/STOP commands from the website to the Pi and ride data back." },
          { id: "web", x: 575, y: 236, label: "Web dashboard", sub: "React · Recharts", info: "Rider selection, start/stop controls and ride analytics." },
        ],
        edges: [["imu", "pi"], ["gps", "pi"], ["cam", "pi"], ["pi", "sb", "ride data"], ["sb", "web", "realtime"]],
      },
    },
    {
      id: "shell", short: "POSIX Shell", code: "PRJ-006", featured: false, name: "POSIX Shell",
      category: "Systems", tag: "Systems · C",
      line: "A Unix shell in C99 with job control, pipelines, redirection and persistent history.",
      problem: "Understand how a shell really manages processes, terminals and signals.",
      stack: ["C99", "POSIX", "fork/exec", "signals", "pipes", "Expect/Tcl"],
      context: "OSN mini-project 1 · course assignment",
      myPart: "",
      features: [
        "Process groups with foreground signal routing (Ctrl-C / Ctrl-Z)",
        "fg / bg / activities; zombie-free reaping via SIGCHLD + WNOHANG",
        "Pipelines up to 10 stages; < > >> redirection; recursive-descent syntax checker",
        "Built-ins hop, reveal, log, ping; 15-command persistent history",
      ],
      stats: [["78/80", "Expect tests"], ["10", "stage pipelines"]],
      github: "https://github.com/santhoshmstr143/OSN-MP1/tree/main/shell",
      screenshots: [],
      arch: {
        nodes: [
          { id: "in", x: 66, y: 140, label: "Input", sub: "prompt · history", info: "Reads a line, records it in the 15-entry persistent log." },
          { id: "parse", x: 226, y: 140, label: "Parser", sub: "recursive-descent check", info: "Tokenizes and validates syntax before anything runs." },
          { id: "exec", x: 414, y: 140, label: "Executor", sub: "fork · exec · pipe · dup2", info: "Runs built-ins or external programs, wiring pipelines and redirections." },
          { id: "jobs", x: 548, y: 50, label: "Job table", sub: "fg · bg · activities", info: "Tracks background jobs and their Running/Stopped state." },
          { id: "sig", x: 540, y: 230, label: "Signals", sub: "SIGINT · SIGTSTP · SIGCHLD", info: "Routes Ctrl-C / Ctrl-Z to the foreground process group; reaps children with WNOHANG." },
        ],
        edges: [["in", "parse"], ["parse", "exec"], ["exec", "jobs"], ["exec", "sig"], ["sig", "jobs"]],
      },
    },
    {
      id: "sham", short: "S.H.A.M.", code: "PRJ-007", featured: false, name: "S.H.A.M. — Reliable UDP",
      category: "Networking", tag: "Networking · C",
      line: "A TCP-like reliable transport protocol over UDP, for file transfer and two-way chat.",
      problem: "UDP gives no delivery, ordering or duplication guarantees — build them yourself.",
      stack: ["C", "UDP sockets", "select()", "sendmsg/iovec", "OpenSSL"],
      context: "OSN mini-project 1 · course assignment",
      myPart: "",
      features: [
        "Packed 12-byte header; 3-way handshake and 4-way close",
        "Sliding window (10 × 1 KB), cumulative ACKs, 500 ms retransmission",
        "Out-of-order buffering; sender honours the advertised window (fixed at 8 KB by the server)",
        "Simulated packet loss; MD5 verification of received files",
      ],
      stats: [["12 B", "packet header"], ["10", "packets in flight"], ["500 ms", "retransmit timeout"]],
      github: "https://github.com/santhoshmstr143/OSN-MP1/tree/main/networking",
      screenshots: [],
      arch: {
        nodes: [
          { id: "cli", x: 100, y: 140, label: "Client", sub: "sender · sliding window", info: "Sends up to 10 × 1 KB packets in flight and retransmits on a 500 ms timeout." },
          { id: "data", x: 320, y: 44, label: "UDP data path", sub: "seq · len · flags", info: "Packets carry a packed 12-byte header: seq, ack, flags (SYN/ACK/FIN/FILENAME), window." },
          { id: "srv", x: 540, y: 140, label: "Server", sub: "reorder buffer · MD5", info: "Buffers out-of-order packets, drops duplicates, optionally simulates loss and prints the MD5 of the received file." },
          { id: "ack", x: 320, y: 236, label: "ACK path", sub: "cumulative ACK · window", info: "Cumulative ACKs plus the advertised window, which the sender honours (the server advertises a fixed 8 KB)." },
        ],
        edges: [["cli", "data", "DATA"], ["data", "srv"], ["srv", "ack", "ACK"], ["ack", "cli"]],
      },
    },
  ],
};
