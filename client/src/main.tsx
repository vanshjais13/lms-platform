import React, { useMemo, useState, useEffect } from "react";
import { createRoot } from "react-dom/client";

import {
  ArrowLeft,
  BadgeIndianRupee,
  BarChart3,
  Bell,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Heart,
  Home,
  Library,
  LogOut,
  Moon,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Settings,
  Table2,
  UserCog,
  Users
} from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import "./styles.css";

type Role = "admin" | "user";
type View =
  | "landing"
  | "signup"
  | "chart"
  | "home"
  | "transactions"
  | "bookAvailable"
  | "searchResults"
  | "bookIssue"
  | "returnBook"
  | "payFine"
  | "reports"
  | "booksReport"
  | "moviesReport"
  | "membershipsReport"
  | "activeIssues"
  | "overdueReturns"
  | "issueRequests"
  | "maintenance"
  | "addMembership"
  | "updateMembership"
  | "addBook"
  | "updateBook"
  | "userManagement"
  | "confirmation"
  | "cancel"
  | "logout";
type ModernView =
  | "browseBooks"
  | "bookDetails"
  | "myBooks"
  | "wishlist"
  | "profile"
  | "notifications"
  | "adminBooks"
  | "adminUsers"
  | "adminFines"
  | "adminAnalytics"
  | "adminNotifications";
type AppView = View | ModernView;

type CatalogItem = {
  serial: string;
  type: "book" | "movie";
  name: string;
  author: string;
  category: string;
  status: "Available" | "Issued" | "Maintenance";
  stock: number;
  cost: number;
  procurementDate: string;
};

type Member = {
  id: string;
  firstName: string;
  lastName: string;
  contact: string;
  address: string;
  aadhar: string;
  startDate: string;
  endDate: string;
  status: "Active" | "Inactive";
  pendingFine: number;
};

type Issue = {
  serial: string;
  itemName: string;
  memberId: string;
  issueDate: string;
  returnDate: string;
};

type RequestRow = {
  id: string;
  memberId: string;
  itemName: string;
  requestedDate: string;
  fulfilledDate: string;
  status: "Pending" | "Approved" | "Rejected";
};

type AppUser = {
  id: string;   // 👈 ADD THIS
  name: string;
  email: string;
  password: string;
  active: boolean;
  admin: boolean;
};

type ReturnHistory = Issue & {
  actualReturnDate: string;
  fine: number;
};

type ActivityLog = {
  time: string;
  actor: string;
  action: string;
};

const today = () => new Date().toISOString().slice(0, 10);

const addDays = (date: string, days: number) => {
  const next = new Date(`${date}T00:00:00`);
  next.setDate(next.getDate() + days);
  return next.toISOString().slice(0, 10);
};

const dateDiff = (from: string, to: string) => {
  
  const start = new Date(`${from}T00:00:00`).getTime();
  const end = new Date(`${to}T00:00:00`).getTime();
  return Math.ceil((end - start) / 86400000);
};

const initialCatalog: CatalogItem[] = [
  // 🔹 Computer Science (CSE)
  {
    serial: "CSE001",
    type: "book",
    name: "Data Structures & Algorithms",
    author: "Mark Allen Weiss",
    category: "CSE",
    status: "Available",
    stock: 3,
    cost: 700,
    procurementDate: "2026-01-10"
  },
  {
    serial: "CSE002",
    type: "book",
    name: "Operating System Concepts",
    author: "Galvin",
    category: "CSE",
    status: "Available",
    stock: 2,
    cost: 650,
    procurementDate: "2026-01-15"
  },

  // 🔹 AIML
  {
    serial: "AIML001",
    type: "book",
    name: "Machine Learning Basics",
    author: "Tom Mitchell",
    category: "AIML",
    status: "Available",
    stock: 3,
    cost: 800,
    procurementDate: "2026-02-01"
  },
  {
    serial: "AIML002",
    type: "book",
    name: "Deep Learning",
    author: "Ian Goodfellow",
    category: "AIML",
    status: "Issued",
    stock: 1,
    cost: 900,
    procurementDate: "2026-02-05"
  },

  // 🔹 Mechanical
  {
    serial: "ME001",
    type: "book",
    name: "Thermodynamics",
    author: "P.K. Nag",
    category: "ME",
    status: "Available",
    stock: 2,
    cost: 600,
    procurementDate: "2026-02-10"
  },
  {
    serial: "ME002",
    type: "book",
    name: "Fluid Mechanics",
    author: "R.K. Rajput",
    category: "ME",
    status: "Available",
    stock: 2,
    cost: 550,
    procurementDate: "2026-02-12"
  },

  // 🔹 Electrical
  {
    serial: "EE001",
    type: "book",
    name: "Basic Electrical Engineering",
    author: "V.K. Mehta",
    category: "EC",
    status: "Available",
    stock: 3,
    cost: 500,
    procurementDate: "2026-03-01"
  },
  {
    serial: "EE002",
    type: "book",
    name: "Power Systems",
    author: "B.L. Theraja",
    category: "EC",
    status: "Issued",
    stock: 1,
    cost: 650,
    procurementDate: "2026-03-05"
  },

  // 🔹 Civil
  {
    serial: "CE001",
    type: "book",
    name: "Structural Analysis",
    author: "Hibbeler",
    category: "CE",
    status: "Available",
    stock: 2,
    cost: 700,
    procurementDate: "2026-03-10"
  },
  {
    serial: "CE002",
    type: "book",
    name: "Engineering Mechanics",
    author: "Bansal",
    category: "CE",
    status: "Available",
    stock: 3,
    cost: 600,
    procurementDate: "2026-03-12"
  }
];

const initialMembers: Member[] = [
  { id: "M1001", firstName: "Asha", lastName: "Mehta", contact: "9876543210", address: "Pune", aadhar: "111122223333", startDate: "2026-01-01", endDate: "2026-07-01", status: "Active", pendingFine: 0 },
  { id: "M1002", firstName: "Rahul", lastName: "Nair", contact: "9988776655", address: "Mumbai", aadhar: "444455556666", startDate: "2025-11-15", endDate: "2026-11-15", status: "Active", pendingFine: 40 }
];

const initialIssues: Issue[] = [
  { serial: "SCB000002", itemName: "Chemistry Today", memberId: "M1001", issueDate: addDays(today(), -3), returnDate: addDays(today(), 12) },
  { serial: "PDM000001", itemName: "Daily Discipline", memberId: "M1002", issueDate: addDays(today(), -24), returnDate: addDays(today(), -9) }
];

const categories = ["CSE", "ME", "CE", "AIML", "EC"];

function App() {
  const [showPopup, setShowPopup] = useState(false);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState<Role | null>(null);
  const [view, setView] = useState<AppView>("landing");
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  
const [catalog, setCatalog] = useState<CatalogItem[]>(() => {
  const saved = localStorage.getItem("catalog");
  return saved ? JSON.parse(saved) : initialCatalog;
});  const [members, setMembers] = useState<Member[]>(initialMembers);
const [issues, setIssues] = useState<Issue[]>(() => {
  const saved = localStorage.getItem("issues");
  return saved ? JSON.parse(saved) : initialIssues;
});  const [requests, setRequests] = useState<RequestRow[]>([
    { id: "REQ1001", memberId: "M1001", itemName: "Micro Economics", requestedDate: today(), fulfilledDate: "", status: "Pending" }
  ]);
  const [returnHistory, setReturnHistory] = useState<ReturnHistory[]>([
    { serial: "FCB000001", itemName: "The Last Letter", memberId: "M1001", issueDate: addDays(today(), -30), returnDate: addDays(today(), -15), actualReturnDate: addDays(today(), -14), fine: 10 }
  ]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([
    { time: new Date().toLocaleString(), actor: "system", action: "Library Management System initialized" }
  ]);
const [users, setUsers] = useState<AppUser[]>(() => {
  const saved = localStorage.getItem("users");
  return saved
    ? JSON.parse(saved)
    : [
        { id: "U1", name: "Admin", email: "adm@gmail.com", password: "adm", active: true, admin: true },
{ id: "U2", name: "User", email: "user@gmail.com", password: "user", active: true, admin: false }
      ];
});
  const [selectedSerial, setSelectedSerial] = useState("");
  const [selectedDetailSerial, setSelectedDetailSerial] = useState(initialCatalog[0]?.serial ?? "");
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [darkMode, setDarkMode] = useState(false);
  const [payFineDraft, setPayFineDraft] = useState<{
    serial: string;
    itemName: string;
    author: string;
    issueDate: string;
    expectedReturnDate: string;
    actualReturnDate: string;
    fine: number;
  } | null>(null);
  const [history, setHistory] = useState<AppView[]>([]);
  useEffect(() => {
    try {
      const savedUser = localStorage.getItem("currentUser");
      const savedRole = localStorage.getItem("role");

      if (savedUser && savedRole) {
        setCurrentUser(JSON.parse(savedUser));
        setRole(savedRole as Role);
        setView("home"); // 🔥 MOST IMPORTANT FIX
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  // ✅ SAVE users separately
  useEffect(() => {
    localStorage.setItem("users", JSON.stringify(users));
  }, [users]);

  useEffect(() => {
  localStorage.setItem("issues", JSON.stringify(issues));
}, [issues]);

useEffect(() => {
  localStorage.setItem("catalog", JSON.stringify(catalog));
}, [catalog]);

  const go = (next: AppView) => {
    if (next === view) return;
    setHistory((previous) => [...previous, view]);
    setView(next);
  };
  const back = () => {
    setHistory((previous) => {
      const nextHistory = [...previous];
      const previousView = nextHistory.pop();
      setView(previousView ?? (role ? "home" : "landing"));
      return nextHistory;
    });
  };
  const home = () => go(role ? "home" : "landing");
  const logout = () => {
  setRole(null);
  setCurrentUser(null);

  // 🔥 ADD THIS
  localStorage.removeItem("currentUser");
  localStorage.removeItem("role");

  setHistory([]);
  setView("landing");
};

  const metrics = useMemo(() => {
    const availableItems = catalog.filter((item) => item.status === "Available").length;
    const overdueItems = issues.filter((issue) => issue.returnDate < today()).length;
    const pendingFine = members.reduce((sum, member) => sum + member.pendingFine, 0);
    return {
      totalItems: catalog.length,
      availableItems,
      activeIssues: issues.filter(issue => issue.returnDate >= today()).length,
      overdueItems,
      members: members.filter((member) => member.status === "Active").length,
      pendingFine
    };
  }, [catalog, issues, members]);

  if (loading) {
    return <div style={{ padding: 50 }}>Loading...</div>;
  }
  const logAction = (action: string, actor = role ?? "system") => {
    setActivityLogs((rows) => [{ time: new Date().toLocaleString(), actor, action }, ...rows].slice(0, 30));
  };

  const shell = (children: React.ReactNode) => (
    <div className={darkMode ? "app-shell dark-mode" : "app-shell"}>
      <header className="topbar">
        <button className="brand" onClick={home} aria-label="Go to home">
          <Library size={22} />
          <span>
            <strong>LibraDesk</strong>
            <small>Library Management System</small>
          </span>
        </button>
        <nav className="top-nav" aria-label="Primary navigation">
          {role && <button className={view === "chart" ? "nav-active" : "ghost"} onClick={() => go("chart")}>Chart</button>}
          {role === "user" && <button className={view === "browseBooks" ? "nav-active" : "ghost"} onClick={() => go("browseBooks")}>Browse</button>}
          {role === "user" && <button className={view === "myBooks" ? "nav-active" : "ghost"} onClick={() => go("myBooks")}>My Books</button>}
          {role === "admin" && <button className={view === "adminBooks" ? "nav-active" : "ghost"} onClick={() => go("adminBooks")}>Books</button>}
          {role === "admin" && <button className={view === "adminUsers" ? "nav-active" : "ghost"} onClick={() => go("adminUsers")}>Users</button>}
          {role && <button className={view === "reports" ? "nav-active" : "ghost"} onClick={() => go("reports")}>Reports</button>}
          {role === "admin" && <button className={view === "maintenance" ? "nav-active" : "ghost"} onClick={() => go("maintenance")}>Maintenance</button>}
        </nav>
        <div className="session-pill">
          <span>{role ? role : "guest"}</span>
          <strong>{role ? `${role.toUpperCase()} session` : "Select login"}</strong>
        </div>
        <div className="top-actions">
         {!role && history.length > 0 && (
  <button className="ghost icon-text" onClick={back}>
    <ArrowLeft size={16} /> Back
  </button>
)}
          <button className="ghost icon-text" onClick={() => setDarkMode((enabled) => !enabled)}><Moon size={16} /> {darkMode ? "Light" : "Dark"}</button>
          {role && <button className="ghost icon-text" onClick={home}><Home size={16} /> Home</button>}
          {role && <button className="ghost icon-text" onClick={logout}><LogOut size={16} /> Log Out</button>}
        </div>
      </header>
      <main>{children}</main>
    </div>
  );

  // 🔹 Handle public views (no login required)
if (view === "landing") {
  return shell(
    <LoginHub
  users={users}
  setRole={setRole}
  setUsers={setUsers}
  go={go}
  setCurrentUser={setCurrentUser} // ✅ ADD
/>
  );
}

if (view === "logout") {
  return shell(
    <Message
      title="You have successfully logged out."
      actionLabel="Login"
      onAction={() => go("landing")}
    />
  );
}

if (view === "chart") {
  return shell(
    role ? (
      <Chart go={go} role={role} />
    ) : (
    <LoginHub
  users={users}
  setRole={setRole}
  setUsers={setUsers}
  go={go}
  setCurrentUser={setCurrentUser} // ✅ ADD
/>
    )
  );
}

if (!role) {
  return shell(
   <LoginHub
  users={users}
  setRole={setRole}
  setUsers={setUsers}
  go={go}
  setCurrentUser={setCurrentUser} // ✅ ADD
/>
  );
}

// 🔹 Common props
const common = { go, role, home, logout };

// 🔹 Main App Views
return shell(
  <>
    {view === "home" && (
      <HomePage
        role={role}
        go={go}
        metrics={metrics}
        catalog={catalog}
        issues={issues}
        members={members}
        setSelectedDetailSerial={setSelectedDetailSerial}
      />
    )}

    {view === "browseBooks" && (
      <BrowseBooks
        catalog={catalog}
        wishlist={wishlist}
        setWishlist={setWishlist}
        setSelectedDetailSerial={setSelectedDetailSerial}
        go={go}
      />
    )}

    {view === "bookDetails" && (
      <BookDetails
        item={
          catalog.find((book) => book.serial === selectedDetailSerial) ??
          catalog[0]
        }
        wishlist={wishlist}
        setWishlist={setWishlist}
        setSelectedSerial={setSelectedSerial}
        go={go}
      />
    )}

    {view === "myBooks" && (
      <MyBooks
        issues={issues}
        returnHistory={returnHistory}
        catalog={catalog}
        go={go}
        setPayFineDraft={setPayFineDraft}
      />
    )}

    {view === "wishlist" && (
      <Wishlist
        catalog={catalog}
        wishlist={wishlist}
        setWishlist={setWishlist}
        setSelectedDetailSerial={setSelectedDetailSerial}
        go={go}
      />
    )}

    {view === "profile" && (
  <Profile role={role} issues={issues} currentUser={currentUser} />
)}

    {view === "notifications" && (
      <UserNotifications issues={issues} catalog={catalog} />
    )}

    {view === "adminBooks" && (
      <AdminBooks
        catalog={catalog}
        setCatalog={setCatalog}
        go={go}
        logAction={logAction}
      />
    )}

    {view === "adminUsers" && (
      <AdminUsers
        users={users}
        setUsers={setUsers}
        go={go}
        logAction={logAction}
      />
    )}

    {view === "adminFines" && (
      <FineManagement issues={issues} members={members} />
    )}

    {view === "adminAnalytics" && (
      <AdminAnalytics
        catalog={catalog}
        issues={issues}
        members={members}
        activityLogs={activityLogs}
      />
    )}

    {view === "adminNotifications" && (
      <AdminNotifications issues={issues} />
    )}

    {view === "transactions" && <Transactions go={go} />}
    {view === "bookAvailable" && (
      <BookAvailable
        catalog={catalog}
        setSelectedSerial={setSelectedSerial}
        go={go}
      />
    )}

    {view === "searchResults" && (
      <SearchResults
        catalog={catalog}
        selectedSerial={selectedSerial}
        setSelectedSerial={setSelectedSerial}
        go={go}
      />
    )}

    {view === "bookIssue" && (
      <BookIssue
        catalog={catalog}
        selectedSerial={selectedSerial}
        setCatalog={setCatalog}
        setIssues={setIssues}
        setRequests={setRequests}
        go={go}
        logAction={logAction}
      />
    )}

    {view === "returnBook" && (
      <ReturnBook
        catalog={catalog}
        issues={issues}
        setPayFineDraft={setPayFineDraft}
        go={go}
      />
    )}

    {view === "payFine" && (
      <PayFine
        draft={payFineDraft}
        issues={issues}
        setIssues={setIssues}
        setCatalog={setCatalog}
        members={members}
        setMembers={setMembers}
        setReturnHistory={setReturnHistory}
        go={go}
        logAction={logAction}
      />
    )}

    {view === "reports" && <Reports go={go} />}
    {view === "booksReport" && (
      <CatalogReport
        title="Master List of Books"
        rows={catalog.filter((item) => item.type === "book")}
      />
    )}

    {view === "moviesReport" && (
      <CatalogReport
        title="Master List of Movies"
        rows={catalog.filter((item) => item.type === "movie")}
      />
    )}

    {view === "membershipsReport" && (
      <MembershipReport members={members} />
    )}

    {view === "activeIssues" && (
      <IssueReport title="Active Issues" rows={issues} />
    )}

    {view === "overdueReturns" && (
      <OverdueReport issues={issues} />
    )}

    {view === "issueRequests" && (
      <RequestReport
        rows={requests}
        setRequests={setRequests}
        logAction={logAction}
      />
    )}

    {view === "maintenance" &&
      (role === "admin" ? (
        <Maintenance go={go} />
      ) : (
        <Message
          title="Maintenance is available for Admin only."
          actionLabel="Home"
          onAction={home}
        />
      ))}

    {view === "addMembership" && (
      <AddMembership setMembers={setMembers} go={go} />
    )}

    {view === "updateMembership" && (
      <UpdateMembership
        members={members}
        setMembers={setMembers}
        go={go}
      />
    )}

    {view === "addBook" && (
      <AddBook setCatalog={setCatalog} go={go} />
    )}

    {view === "updateBook" && (
      <UpdateBook
        catalog={catalog}
        setCatalog={setCatalog}
        go={go}
      />
    )}

    {view === "userManagement" && (
      <UserManagement
        users={users}
        setUsers={setUsers}
        go={go}
      />
    )}

    {view === "confirmation" && (
      <Message
        title="Transaction completed successfully."
        actionLabel="Home"
        onAction={home}
      />
    )}

    {view === "cancel" && (
      <Message
        title="Transaction cancelled."
        actionLabel="Home"
        onAction={home}
      />
    )}

    <FooterNav {...common} />
  </>
);
}

function LoginHub({ users, setRole, setUsers, go, setCurrentUser }: {
  users: AppUser[];
  setRole: (role: Role) => void;
  setUsers: React.Dispatch<React.SetStateAction<AppUser[]>>;
  go: (view: View) => void;
  setCurrentUser: (user: AppUser) => void; // ✅ ADD
})
{
  return (
    <section className="login-layout">
      <div className="login-copy">
        <span className="eyebrow">Operations Console</span>
        <h1>Manage and Explore Your Library</h1>
<p>
  Continue as an Admin to manage books and users, or as a User to browse,
  issue, and track your reading.
</p>

<p style={{ marginTop: "10px", opacity: 0.8 }}>
  Smart library system with issue, return, and fine tracking.
</p>
        <div className="login-stats">
          <span><strong>2</strong> role paths</span>
          <span><strong>6</strong> reports</span>
          <span><strong>15</strong> day issue window</span>
        </div>
      </div>
      <div className="login-grid">
        <LoginCard 
  title="Admin Login" 
  users={users.filter((user) => user.admin)} 
  setCurrentUser={setCurrentUser}
  onSuccess={() => { setRole("admin"); go("home"); }} 
/>

<LoginCard 
  title="User Login" 
  users={users.filter((user) => !user.admin)} 
  setCurrentUser={setCurrentUser}
  onSuccess={() => { setRole("user"); go("home"); }} 
/>
<SignupCard 
  users={users} 
  setUsers={setUsers} 
/>      </div>
    </section>
  );
}

function LoginCard({
  title,
  users,
  expectedUser = "",
  expectedPassword = "",
  onSuccess,
  setCurrentUser
}: {
  title: string;
  users: AppUser[];
  expectedUser?: string;
  expectedPassword?: string;
  onSuccess: () => void;
  setCurrentUser: (user: AppUser) => void;
}) {
  const [userId, setUserId] = useState("");
const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  return (
    <form
      className="panel login-card"
      onSubmit={(event) => {
        event.preventDefault();

        // 🔍 find user
        const loggedUser = users.find(
          (user) =>
            user.active &&
            user.email === userId &&
            user.password === password
        );

        

    if (loggedUser) {
  const userData = loggedUser
    ? loggedUser
    : {
        id: "U0",
        name: "Admin",
        email: userId,
        password,
        active: true,
        admin: true
      };

  setCurrentUser(userData);
  localStorage.setItem("currentUser", JSON.stringify(userData));
  localStorage.setItem("role", userData.admin ? "admin" : "user");

  onSuccess();



        } else {
          setError("Invalid email or password.");
        }
      }}
    >
      <h2>{title}</h2>

      <label>
        Email
        <input
          type="email"
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
          placeholder="Enter your email"
        />
      </label>

      <label>
        Password
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </label>

      {error && <p className="error">{error}</p>}

      <button type="submit">Login</button>
    </form>
  );
}

function SignupCard({
 
  users,
  setUsers
}: {
  users: AppUser[];
  setUsers: React.Dispatch<React.SetStateAction<AppUser[]>>;
}) {
  const [userId, setUserId] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [accountType, setAccountType] = useState<Role>("user");
  const [error, setError] = useState("");
  const [showPopup, setShowPopup] = useState(false);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    const cleanUserId = userId.trim();
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// reset error (optional but recommended)
setError("");

// 🔹 Empty fields check
if (!username || !cleanUserId || !password || !confirmPassword) {
  setError("All fields are required.");
  return;
}

// 🔹 Password match check
if (password !== confirmPassword) {
  setError("Passwords do not match.");
  return;
}

// 🔹 Email validation
if (!emailRegex.test(cleanUserId)) {
  setError("Please enter a valid email (e.g. abc@gmail.com)");
  return;
}

    // 🔹 Duplicate check
    if (users.some((u) => u.email.toLowerCase() === cleanUserId.toLowerCase())) {
  setError("Email already exists.");
  return;
}

setUsers((prev) => [
  ...prev,
  {
    id: "U" + Date.now(),   // 🔥 UNIQUE ID
    name: username,
    email: cleanUserId,
    password,
    active: true,
    admin: accountType === "admin"
  }
]);

    // 🔹 Reset + show popup
    setUserId("");
    setPassword("");
    setConfirmPassword("");
    setError("");
    setShowPopup(true);
  };

  return (
    <>
      <form className="panel login-card signup-card" onSubmit={handleSubmit}>
        <div className="card-heading">
          <span className="eyebrow">New account</span>
          <h2>Sign Up</h2>
        </div>

        {/* 🔹 Role Selection */}
        <div className="role-choice">
          <button
            type="button"
            className={accountType === "user" ? "role-option selected" : "role-option"}
            onClick={() => setAccountType("user")}
          >
            <Users size={18} />
            <span>User</span>
            <small>Reports and transactions</small>
          </button>

          <button
            type="button"
            className={accountType === "admin" ? "role-option selected" : "role-option"}
            onClick={() => setAccountType("admin")}
          >
            <ShieldCheck size={18} />
            <span>Admin</span>
            <small>Maintenance included</small>
          </button>
        </div>

        {/* 🔹 Inputs */}

{/* Username */}
<div className="floating-input">
  <input
    type="text"
    value={username}
    onChange={(e) => setUsername(e.target.value)}
    required
  />
  <label>Username</label>
</div>

{/* Email */}
<div className="floating-input">
  <input
    type="email"
    value={userId}
    onChange={(e) => setUserId(e.target.value)}
    required
  />
  <label>Email Address</label>
</div>

{/* Password */}
<div className="floating-input">
  <input
    type="password"
    value={password}
    onChange={(e) => setPassword(e.target.value)}
    required
  />
  <label>Password</label>
</div>

{/* Confirm Password */}
<div className="floating-input">
  <input
    type="password"
    value={confirmPassword}
    onChange={(e) => setConfirmPassword(e.target.value)}
    required
  />
  <label>Confirm Password</label>
</div>

        {error && <p className="error">{error}</p>}

        <button type="submit">
          Create {accountType === "admin" ? "Admin" : "User"} Account
        </button>
      </form>

      {/* 🔹 Popup */}
      {showPopup && (
        <div className="popup">
          <div className="popup-box">
            <h3>✅ Account Created Successfully</h3>
            <p>Now login using your credentials</p>
            <button onClick={() => setShowPopup(false)}>OK</button>
          </div>
        </div>
      )}
    </>
  );
}

function Chart({ go, role }: { go: (view: AppView) => void; role: Role | null }) {
  return (
    <section className="flow">
      <h1>Application Flow</h1>
      <div className="flow-grid">
        <button onClick={() => go("landing")}>Admin Login / User Login</button>
        <button onClick={() => go(role ? "home" : "landing")}>Home Page</button>
        <button onClick={() => go("transactions")}>Transactions</button>
        <button onClick={() => go("reports")}>Reports</button>
        <button onClick={() => go("maintenance")}>Maintenance</button>
      </div>
      <p>Admin can access Maintenance, Reports, and Transactions. User can access Reports and Transactions only.</p>
    </section>
  );
}

function bookMeta(item: CatalogItem) {
  return {
    description: `${item.name} is a curated ${item.category.toLowerCase()} ${item.type} selected for readers who want practical, reliable material from the library collection.`,
    coverClass: `cover-${item.category.toLowerCase().replace(/\s+/g, "-")}`,
    popularity: item.status === "Issued" ? "Trending" : "Recently added"
  };
}

function HomePage({ role, go, metrics, catalog, issues, members, setSelectedDetailSerial }: {
  role: Role;
  go: (view: AppView) => void;
  metrics: { totalItems: number; availableItems: number; activeIssues: number; overdueItems: number; members: number; pendingFine: number };
  catalog: CatalogItem[];
  issues: Issue[];
  members: Member[];
  setSelectedDetailSerial: (serial: string) => void;
}) {
  if (role === "user") {
    const featured = catalog.slice(0, 4);
    const dueSoon = issues.filter((issue) => dateDiff(today(), issue.returnDate) <= 5 && issue.returnDate >= today()).length;
    return (
      <section className="stack">
        <div className="hero reader-hero">
          <div>
            <span className="eyebrow">Reader portal</span>
            <h1>Find your next book and keep returns on track.</h1>
            <p>Browse the catalog, review issued books, save favorites, and check reminders from a clean student-friendly dashboard.</p>
            <div className="hero-actions">
              <button onClick={() => go("browseBooks")}><Search size={16} /> Browse Books</button>
              <button className="secondary" onClick={() => go("myBooks")}><BookOpen size={16} /> My Books</button>
            </div>
          </div>
          <div className="reader-summary">
            <Metric icon={<BookOpen />} label="Books Issued" value={issues.filter(issue => issue.returnDate >= today()).length} tone="blue" />
            <Metric icon={<CalendarClock />} label="Due Soon" value={dueSoon} tone="amber" />
            <Metric icon={<Bell />} label="Alerts" value={Math.max(dueSoon, metrics.overdueItems)} tone="red" />
          </div>
        </div>
        <section className="panel">
          <div className="section-title">
            <div>
              <span className="eyebrow">For you</span>
              <h2>Recently Added & Popular</h2>
            </div>
            <button className="ghost" onClick={() => go("browseBooks")}>View all</button>
          </div>
          <div className="book-grid">
            {featured.map((item) => (
              <BookCard key={item.serial} item={item} onOpen={() => { setSelectedDetailSerial(item.serial); go("bookDetails"); }} />
            ))}
          </div>
        </section>
      </section>
    );
  }

  return (
    <section className="stack">
      <div className="hero admin-hero">
        <div>
          <span className="eyebrow">Librarian panel</span>
          <h1>Control the collection, users, returns, and overdue fines.</h1>
          <p>Admin tools are focused on operations: catalog management, issue tracking, fine collection, and analytics.</p>
        </div>
        <div className="module-row">
          <button className="module" onClick={() => go("adminBooks")}><Settings /><span>Manage Books</span><small>Add, edit, update catalog</small></button>
          <button className="module" onClick={() => go("adminUsers")}><Users /><span>Manage Users</span><small>Accounts and status</small></button>
          <button className="module" onClick={() => go("transactions")}><ClipboardList /><span>Issue / Return</span><small>Manual circulation</small></button>
          <button className="module" onClick={() => go("adminAnalytics")}><BarChart3 /><span>Analytics</span><small>Borrowing and overdue trends</small></button>
        </div>
      </div>
      <div className="metric-grid">
        <Metric icon={<BookOpen />} label="Catalog Items" value={metrics.totalItems} />
        <Metric icon={<CheckCircle2 />} label="Available" value={metrics.availableItems} tone="green" />
        <Metric icon={<CalendarClock />} label="Active Issues" value={metrics.activeIssues} tone="blue" />
        <Metric icon={<BarChart3 />} label="Overdue" value={metrics.overdueItems} tone="red" />
        <Metric icon={<Users />} label="Members" value={metrics.members} />
        <Metric icon={<BadgeIndianRupee />} label="Pending Fine" value={metrics.pendingFine} tone="amber" />
      </div>
      <div className="admin-dashboard-grid">
        <section className="panel">
          <div className="section-title">
            <h2>Collection Health</h2>
            <button className="ghost" onClick={() => go("adminAnalytics")}>Analytics</button>
          </div>
          <AdminChart catalog={catalog} />
        </section>
        <section className="panel">
          <div className="section-title">
            <h2>Priority Queue</h2>
            <button className="ghost" onClick={() => go("adminFines")}>Fines</button>
          </div>
          <DataTable headers={["Signal", "Count"]} rows={[
            ["Overdue books", String(metrics.overdueItems)],
            ["Pending fines", String(metrics.pendingFine)],
            ["Active members", String(members.filter((member) => member.status === "Active").length)]
          ]} />
        </section>
      </div>
    </section>
  );
}

function Metric({ icon, label, value, tone = "neutral" }: { icon: React.ReactNode; label: string; value: number; tone?: "neutral" | "green" | "blue" | "red" | "amber" }) {
  return (
    <article className={`metric metric-${tone}`}>
      <div className="metric-icon">{icon}</div>
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}

function BookCard({ item, onOpen, action }: { item: CatalogItem; onOpen: () => void; action?: React.ReactNode }) {
  const meta = bookMeta(item);
  return (
    <article className="book-card">
      <button className={`book-cover ${meta.coverClass}`} onClick={onOpen}>
        <span>{item.category}</span>
        <strong>{item.name.slice(0, 2).toUpperCase()}</strong>
      </button>
      <div className="book-card-body">
        <div>
          <span className="eyebrow">{meta.popularity}</span>
          <h3>{item.name}</h3>
          <p>{item.author}</p>
        </div>
        <div className="book-card-footer">
          <StatusBadge status={item.status} />
          {action}
        </div>
      </div>
    </article>
  );
}

function BrowseBooks({ catalog, wishlist, setWishlist, setSelectedDetailSerial, go }: {
  catalog: CatalogItem[];
  wishlist: string[];
  setWishlist: React.Dispatch<React.SetStateAction<string[]>>;
  setSelectedDetailSerial: (serial: string) => void;
  go: (view: AppView) => void;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [availability, setAvailability] = useState("");
  const results = catalog.filter((item) => {
    const search = `${item.name} ${item.author} ${item.category}`.toLowerCase();
    return search.includes(query.toLowerCase()) &&
      (!category || item.category === category) &&
      (!availability || item.status === availability);
  });
  const toggle = (serial: string) => setWishlist((items) => items.includes(serial) ? items.filter((item) => item !== serial) : [...items, serial]);
  return (
    <section className="stack">
      <div className="panel browse-panel">
        <div>
          <span className="eyebrow">Search & Browse</span>
          <h1>Library Catalog</h1>
        </div>
        <div className="filter-bar">
          <label>Search<input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Title, author, category" /></label>
          <label>Genre<select value={category} onChange={(event) => setCategory(event.target.value)}><option value="">All genres</option>{categories.map((cat) => <option key={cat}>{cat}</option>)}</select></label>
          <label>Availability<select value={availability} onChange={(event) => setAvailability(event.target.value)}><option value="">All</option><option>Available</option><option>Issued</option></select></label>
        </div>
      </div>
      <div className="book-grid">
        {results.map((item) => (
          <BookCard
            key={item.serial}
            item={item}
            onOpen={() => { setSelectedDetailSerial(item.serial); go("bookDetails"); }}
            action={<button className="icon-button" onClick={() => toggle(item.serial)} title="Add to wishlist"><Heart size={16} fill={wishlist.includes(item.serial) ? "currentColor" : "none"} /></button>}
          />
        ))}
      </div>
    </section>
  );
}

function BookDetails({ item, wishlist, setWishlist, setSelectedSerial, go }: {
  item: CatalogItem;
  wishlist: string[];
  setWishlist: React.Dispatch<React.SetStateAction<string[]>>;
  setSelectedSerial: (serial: string) => void;
  go: (view: AppView) => void;
}) {
  const meta = bookMeta(item);
  const saved = wishlist.includes(item.serial);
  return (
    <section className="panel detail-layout">
      <div className={`book-cover detail-cover ${meta.coverClass}`}><span>{item.category}</span><strong>{item.name.slice(0, 2).toUpperCase()}</strong></div>
      <div>
        <span className="eyebrow">{item.type}</span>
        <h1>{item.name}</h1>
        <p>{meta.description}</p>
        <div className="detail-list">
          <span>Author <strong>{item.author}</strong></span>
          <span>Category <strong>{item.category}</strong></span>
          <span>Serial <strong>{item.serial}</strong></span>
          <span>Status <StatusBadge status={item.stock > 0 ? "Available" : item.status} /></span>
          <span>Stock <strong>{item.stock}</strong></span>
        </div>
        <div className="actions">
          <button disabled={item.stock <= 0} onClick={() => { setSelectedSerial(item.serial); go("bookIssue"); }}>Issue Book</button>
          <button className="secondary" onClick={() => setWishlist((items) => saved ? items.filter((serial) => serial !== item.serial) : [...items, item.serial])}><Heart size={16} fill={saved ? "currentColor" : "none"} /> {saved ? "Saved" : "Wishlist"}</button>
        </div>
      </div>
    </section>
  );
}

function MyBooks({ issues, returnHistory, catalog, go, setPayFineDraft }: {
  issues: Issue[];
  returnHistory: ReturnHistory[];
  catalog: CatalogItem[];
  go: (view: AppView) => void;
  setPayFineDraft: React.Dispatch<React.SetStateAction<{ serial: string; itemName: string; author: string; issueDate: string; expectedReturnDate: string; actualReturnDate: string; fine: number } | null>>;
}) {
  return (
    <section className="panel">
      <div className="section-title">
        <div>
          <span className="eyebrow">Reader account</span>
          <h1>My Books</h1>
        </div>
        <button className="ghost" onClick={() => go("browseBooks")}>Browse more</button>
      </div>
      <DataTable headers={["Book", "Issue Date", "Return Date", "Fine", "Action"]} rows={issues
  .filter(issue => issue.returnDate >= today())
  .map((issue) => {
        const item = catalog.find((entry) => entry.serial === issue.serial);
        const fine = Math.max(0, dateDiff(issue.returnDate, today()) * 10);
        return [issue.itemName, issue.issueDate, issue.returnDate, String(fine), fine > 0 ? "Pending" : "Available"];
      })} />
      <div className="actions">
        <button onClick={() => go("returnBook")}>Return Book</button>
        <button className="secondary" onClick={() => {
          const issue = issues[0];
          const item = catalog.find((entry) => entry.serial === issue?.serial);
          if (issue && item) setPayFineDraft({ serial: issue.serial, itemName: issue.itemName, author: item.author, issueDate: issue.issueDate, expectedReturnDate: issue.returnDate, actualReturnDate: today(), fine: Math.max(0, dateDiff(issue.returnDate, today()) * 10) });
          go("payFine");
        }}>Pay Fine</button>
      </div>
      <h2>Issued Books History</h2>
      <DataTable headers={["Book", "Issue Date", "Expected Return", "Actual Return", "Fine"]} rows={returnHistory.map((row) => [row.itemName, row.issueDate, row.returnDate, row.actualReturnDate, String(row.fine)])} />
    </section>
  );
}

function Wishlist({ catalog, wishlist, setWishlist, setSelectedDetailSerial, go }: {
  catalog: CatalogItem[];
  wishlist: string[];
  setWishlist: React.Dispatch<React.SetStateAction<string[]>>;
  setSelectedDetailSerial: (serial: string) => void;
  go: (view: AppView) => void;
}) {
  const items = catalog.filter((item) => wishlist.includes(item.serial));
  return (
    <section className="panel">
      <div className="section-title"><h1>Wishlist / Favorites</h1><button className="ghost" onClick={() => go("browseBooks")}>Browse</button></div>
      <div className="book-grid">
        {items.map((item) => <BookCard key={item.serial} item={item} onOpen={() => { setSelectedDetailSerial(item.serial); go("bookDetails"); }} action={<button className="icon-button" onClick={() => setWishlist((rows) => rows.filter((serial) => serial !== item.serial))}><Heart size={16} fill="currentColor" /></button>} />)}
      </div>
      {!items.length && <p>No saved books yet.</p>}
    </section>
  );
}

function Profile({ role, issues,currentUser }: { role: Role; issues: Issue[]; currentUser: AppUser | null; }) {
  return (
    <section className="panel profile-layout">
      <div className="avatar">{role === "admin" ? "A" : "U"}</div>
      <div>
        <span className="eyebrow">Profile</span>
        <h1>{role === "admin" ? "Admin Account" : "Reader Account"}</h1>
        <DataTable headers={["Field", "Value"]} rows={[["Role", role], ["Name", currentUser?.name || "-"],["Email", currentUser?.email || "-"], ["Books issued", String(issues.filter(issue => issue.returnDate >= today()).length)], ["Password", "Change password available from account settings"]]} />
      </div>
    </section>
  );
}

function UserNotifications({ issues }: { issues: Issue[]; catalog: CatalogItem[] }) {
  const rows = issues.map((issue) => {
    const days = dateDiff(today(), issue.returnDate);
    return [issue.itemName, days < 0 ? "Overdue" : `${days} day(s) left`, issue.returnDate];
  });
  return <section className="panel"><h1>Notifications</h1><DataTable headers={["Book", "Reminder", "Due Date"]} rows={rows} /></section>;
}

function AdminBooks({ catalog, setCatalog, go, logAction }: { catalog: CatalogItem[]; setCatalog: React.Dispatch<React.SetStateAction<CatalogItem[]>>; go: (view: AppView) => void; logAction: (action: string, actor?: string) => void }) {
  const updateStock = (serial: string, delta: number) => {
    setCatalog((rows) => rows.map((item) => item.serial === serial ? { ...item, stock: Math.max(0, item.stock + delta), status: item.stock + delta > 0 ? "Available" : "Issued" } : item));
    logAction(`Updated stock for ${serial}`);
  };
  const deleteBook = (serial: string) => {
    setCatalog((rows) => rows.filter((item) => item.serial !== serial));
    logAction(`Deleted catalog item ${serial}`);
  };
  return (
    <section className="panel">
      <div className="section-title">
        <div><span className="eyebrow">Librarian control</span><h1>Manage Books</h1></div>
        <div className="actions"><button onClick={() => go("addBook")}><Plus size={16} /> Add Book</button><button className="secondary" onClick={() => go("updateBook")}><Pencil size={16} /> Edit Book</button></div>
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Serial No</th><th>Name</th><th>Author</th><th>Category</th><th>Status</th><th>Stock</th><th>Actions</th></tr></thead>
          <tbody>
            {catalog.map((row) => (
              <tr key={row.serial}>
                <td>{row.serial}</td><td>{row.name}</td><td>{row.author}</td><td>{row.category}</td><td><StatusBadge status={row.status} /></td><td>{row.stock}</td>
                <td><div className="row-actions"><button className="ghost" onClick={() => updateStock(row.serial, 1)}>+ Stock</button><button className="ghost" onClick={() => updateStock(row.serial, -1)}>- Stock</button><button className="danger" onClick={() => deleteBook(row.serial)}>Delete</button></div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function AdminUsers({ users, setUsers, go, logAction }: { users: AppUser[]; setUsers: React.Dispatch<React.SetStateAction<AppUser[]>>; go: (view: AppView) => void; logAction: (action: string, actor?: string) => void }) {
  const toggleActive = (id: string) => {
  setUsers((rows) =>
    rows.map((user) =>
      user.id === id ? { ...user, active: !user.active } : user
    )
  );
  logAction(`Toggled active status`);
};

const toggleRole = (id: string) => {
  setUsers((rows) =>
    rows.map((user) =>
      user.id === id ? { ...user, admin: !user.admin } : user
    )
  );
  logAction(`Changed role`);
};
  return (
    <section className="panel">
      <div className="section-title">
        <div><span className="eyebrow">Accounts</span><h1>Manage Users</h1></div>
        <button onClick={() => go("userManagement")}><UserCog size={16} /> Open User Management</button>
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>User ID</th><th>Role</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>{user.email}</td> <td>{user.admin ? "Admin" : "User"}</td><td><StatusBadge status={user.active ? "Active" : "Inactive"} /></td>
                <td><div className="row-actions"><button className="ghost" onClick={() => toggleActive(user.id)}>{user.active ? "Block" : "Unblock"}</button><button className="ghost" onClick={() => toggleRole(user.id)}>Assign {user.admin ? "User" : "Admin"}</button></div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function FineManagement({ issues, members }: { issues: Issue[]; members: Member[] }) {
  return (
    <section className="panel">
      <h1>Fine Management</h1>
      <DataTable headers={["Book", "Member", "Due Date", "Fine"]} rows={issues.map((issue) => [issue.itemName, issue.memberId, issue.returnDate, String(Math.max(0, dateDiff(issue.returnDate, today()) * 10))])} />
      <p>Total unpaid member fines: {members.reduce((sum, member) => sum + member.pendingFine, 0)}</p>
    </section>
  );
}

function AdminChart({ catalog }: { catalog: CatalogItem[] }) {
  const data = categories.map((category) => ({ category, count: catalog.filter((item) => item.category === category).length }));
  return (
    <div className="chart-box">
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="category" />
          <YAxis allowDecimals={false} />
          <Tooltip />
          <Bar dataKey="count" fill="#14665d" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function AdminAnalytics({ catalog, issues, members, activityLogs }: { catalog: CatalogItem[]; issues: Issue[]; members: Member[]; activityLogs: ActivityLog[] }) {
  const statusData = ["Available", "Issued", "Maintenance"].map((status) => ({ name: status, value: catalog.filter((item) => item.status === status).length }));
  const colors = ["#167247", "#b93d31", "#9b6815"];
  return (
    <section className="analytics-grid">
      <section className="panel"><h1>Reports & Analytics</h1><AdminChart catalog={catalog} /></section>
      <section className="panel"><h2>Availability Mix</h2><div className="chart-box"><ResponsiveContainer width="100%" height={260}><PieChart><Pie data={statusData} dataKey="value" nameKey="name" outerRadius={90} label>{statusData.map((_entry, index) => <Cell key={index} fill={colors[index]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer></div></section>
      <section className="panel"><h2>Active Users</h2><Metric icon={<Users />} label="Active Members" value={members.filter((member) => member.status === "Active").length} tone="blue" /></section>
      <section className="panel"><h2>Overdue Reports</h2><DataTable headers={["Book", "Due Date", "Fine"]} rows={issues.filter((issue) => issue.returnDate < today()).map((issue) => [issue.itemName, issue.returnDate, String(Math.max(0, dateDiff(issue.returnDate, today()) * 10))])} /></section>
      <section className="panel"><div className="section-title"><h2>System Activity Logs</h2><button className="ghost" onClick={() => exportCsv("activity-logs", ["Time", "Actor", "Action"], activityLogs.map((log) => [log.time, log.actor, log.action]))}>Export CSV</button></div><DataTable headers={["Time", "Actor", "Action"]} rows={activityLogs.map((log) => [log.time, log.actor, log.action])} /></section>
    </section>
  );
}

function AdminNotifications({ issues }: { issues: Issue[] }) {
  return (
    <section className="panel">
      <div className="section-title"><div><span className="eyebrow">Reminder control</span><h1>Notifications Control</h1></div><button><Bell size={16} /> Send Reminders</button></div>
      <DataTable headers={["Message", "Audience"]} rows={[
        ["Due date reminder", `${issues.length} active issue(s)`],
        ["Book availability alert", "Wishlist subscribers"],
        ["Overdue fine reminder", `${issues.filter((issue) => issue.returnDate < today()).length} overdue issue(s)`]
      ]} />
    </section>
  );
}

function exportCsv(filename: string, headers: string[], rows: string[][]) {
  const csv = [headers, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${filename}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

function ProductDetails() {
  return (
    <section className="panel">
      <h2>Product Details</h2>
      <DataTable headers={["Code No From", "Code No To", "Category"]} rows={[
        ["SC(B/M)000001", "SC(B/M)000004", "Science"],
        ["EC(B/M)000001", "EC(B/M)000004", "Economics"],
        ["FC(B/M)000001", "FC(B/M)000004", "Fiction"],
        ["CH(B/M)000001", "CH(B/M)000004", "Children"],
        ["PD(B/M)000001", "PD(B/M)000004", "Personal Development"]
      ]} />
    </section>
  );
}

function Transactions({ go }: { go: (view: View) => void }) {
  return <Menu title="Transactions" items={[
    ["Is book available?", "bookAvailable"],
    ["Issue book?", "bookIssue"],
    ["Return book?", "returnBook"],
    ["Pay Fine?", "payFine"]
  ]} go={go} />;
}

function Reports({ go }: { go: (view: View) => void }) {
  return <Menu title="Available Reports" items={[
    ["Master List of Books", "booksReport"],
    ["Master List of Movies", "moviesReport"],
    ["Master List of Memberships", "membershipsReport"],
    ["Active Issues", "activeIssues"],
    ["Overdue returns", "overdueReturns"],
    ["Pending Issue Requests", "issueRequests"]
  ]} go={go} />;
}

function Maintenance({ go }: { go: (view: View) => void }) {
  return <Menu title="Housekeeping" items={[
    ["Membership - Add", "addMembership"],
    ["Membership - Update", "updateMembership"],
    ["Books/Movies - Add", "addBook"],
    ["Books/Movies - Update", "updateBook"],
    ["User Management", "userManagement"]
  ]} go={go} />;
}

function Menu({ title, items, go }: { title: string; items: [string, View][]; go: (view: View) => void }) {
  return (
    <section className="panel menu">
      <span className="eyebrow">Module</span>
      <h1>{title}</h1>
      <div className="menu-grid">
        {items.map(([label, target]) => <button className="menu-card" key={target} onClick={() => go(target)}><span>{label}</span><small>Open</small></button>)}
      </div>
    </section>
  );
}

function BookAvailable({ catalog, setSelectedSerial, go }: { catalog: CatalogItem[]; setSelectedSerial: (serial: string) => void; go: (view: View) => void }) {
  const [bookName, setBookName] = useState("");
  const [author, setAuthor] = useState("");
  const [category, setCategory] = useState("");
  const [error, setError] = useState("");
  return (
    <form className="panel form" onSubmit={(event) => {
      event.preventDefault();
      if (!bookName && !author && !category) {
        setError("Enter a book name, author, or category before searching.");
        return;
      }
      const match = catalog.find((item) =>
        (!bookName || item.name === bookName) &&
        (!author || item.author === author) &&
        (!category || item.category === category)
      );
      setSelectedSerial(match?.serial ?? "");
      go("searchResults");
    }}>
      <h1>Book Availability</h1>
      <label>Enter Book Name<input list="bookNames" value={bookName} onChange={(event) => setBookName(event.target.value)} /></label>
      <label>Enter Author<input list="authors" value={author} onChange={(event) => setAuthor(event.target.value)} /></label>
      <label>Category<select value={category} onChange={(event) => setCategory(event.target.value)}><option value="">Select</option>{categories.map((cat) => <option key={cat}>{cat}</option>)}</select></label>
      <datalist id="bookNames">{catalog.map((item) => <option key={item.serial} value={item.name} />)}</datalist>
      <datalist id="authors">{[...new Set(catalog.map((item) => item.author))].map((name) => <option key={name} value={name} />)}</datalist>
      {error && <p className="error">{error}</p>}
      <button type="submit"><Search size={16} /> Search</button>
    </form>
  );
}

function SearchResults({ catalog, selectedSerial, setSelectedSerial, go }: { catalog: CatalogItem[]; selectedSerial: string; setSelectedSerial: (serial: string) => void; go: (view: View) => void }) {
  const rows = catalog;
  return (
    <section className="panel">
      <h1>Book Availability</h1>
      <div className="table-wrap">
      <table>
        <thead><tr><th>Book Name</th><th>Author Name</th><th>Serial Number</th><th>Available</th><th>Select to issue the book</th></tr></thead>
        <tbody>
          {rows.map((item) => (
            <tr key={item.serial}>
              <td>{item.name}</td><td>{item.author}</td><td>{item.serial}</td><td><StatusBadge status={item.stock > 0 ? "Available" : "Issued"} /></td>
              <td><input type="radio" name="selectedBook" disabled={item.stock <= 0} checked={selectedSerial === item.serial} onChange={() => setSelectedSerial(item.serial)} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
      <div className="actions"><button disabled={!selectedSerial} onClick={() => go("bookIssue")}>Issue Selected</button></div>
    </section>
  );
}

function BookIssue({ catalog, selectedSerial, setCatalog, setIssues, setRequests, go, logAction }: {
  catalog: CatalogItem[];
  selectedSerial: string;
  setCatalog: React.Dispatch<React.SetStateAction<CatalogItem[]>>;
  setIssues: React.Dispatch<React.SetStateAction<Issue[]>>;
  setRequests: React.Dispatch<React.SetStateAction<RequestRow[]>>;
  go: (view: View) => void;
  logAction: (action: string, actor?: string) => void;
}) {
  const selected = catalog.find((item) => item.serial === selectedSerial) ?? catalog.find((item) => item.stock > 0);
  const [serial, setSerial] = useState(selected?.serial ?? "");
  const item = catalog.find((entry) => entry.serial === serial);
  const [memberId, setMemberId] = useState("M1001");
  const [issueDate, setIssueDate] = useState(today());
  const [returnDate, setReturnDate] = useState(addDays(today(), 15));
  const [remarks, setRemarks] = useState("");
  const [error, setError] = useState("");
  return (
    <form className="panel form" onSubmit={(event) => {
      event.preventDefault();
      if (!item || item.stock <= 0 || !memberId || issueDate < today() || returnDate > addDays(issueDate, 15) || returnDate < issueDate) {
        setError("Select a book and valid dates. Issue date cannot be before today and return date cannot be more than 15 days ahead.");
        return;
      }
      setIssues((rows) => [...rows, { serial: item.serial, itemName: item.name, memberId, issueDate, returnDate }]);
      setCatalog((rows) => rows.map((entry) => entry.serial === item.serial ? { ...entry, stock: Math.max(0, entry.stock - 1), status: entry.stock - 1 > 0 ? "Available" : "Issued" } : entry));
      setRequests((rows) => rows.map((row) => row.itemName === item.name && row.status === "Pending" ? { ...row, fulfilledDate: today(), status: "Approved" } : row));
      logAction(`Issued ${item.name} to ${memberId}`);
      void remarks;
      go("confirmation");
    }}>
      <h1>Book Issue</h1>
      <label>Enter Book Name<select value={serial} onChange={(event) => setSerial(event.target.value)}><option value="">Select</option>{catalog.filter((item) => item.stock > 0).map((item) => <option key={item.serial} value={item.serial}>{item.name}</option>)}</select></label>
      <label>Enter Author<input value={item?.author ?? ""} readOnly /></label>
      <label>Membership Id<input value={memberId} onChange={(event) => setMemberId(event.target.value)} /></label>
      <label>Issue Date<input type="date" min={today()} value={issueDate} onChange={(event) => { setIssueDate(event.target.value); setReturnDate(addDays(event.target.value, 15)); }} /></label>
      <label>Return Date<input type="date" min={issueDate} max={addDays(issueDate, 15)} value={returnDate} onChange={(event) => setReturnDate(event.target.value)} /></label>
      <label>Remarks<textarea value={remarks} onChange={(event) => setRemarks(event.target.value)} /></label>
      {error && <p className="error">{error}</p>}
      <FormActions go={go} />
    </form>
  );
}

function ReturnBook({ catalog, issues, setPayFineDraft, go }: {
  catalog: CatalogItem[];
  issues: Issue[];
  setPayFineDraft: React.Dispatch<React.SetStateAction<{ serial: string; itemName: string; author: string; issueDate: string; expectedReturnDate: string; actualReturnDate: string; fine: number } | null>>;
  go: (view: View) => void;
}) {
  const [serial, setSerial] = useState(issues[0]?.serial ?? "");
  const issue = issues.find((row) => row.serial === serial);
  const item = catalog.find((entry) => entry.serial === serial);
  const [actualReturnDate, setActualReturnDate] = useState(issue?.returnDate ?? today());
  const [error, setError] = useState("");
  return (
    <form className="panel form" onSubmit={(event) => {
      event.preventDefault();
      if (!issue || !item || !serial) {
        setError("Select a valid issued book and serial number.");
        return;
      }
      const fine = Math.max(0, dateDiff(issue.returnDate, actualReturnDate) * 10);
      setPayFineDraft({ serial, itemName: item.name, author: item.author, issueDate: issue.issueDate, expectedReturnDate: issue.returnDate, actualReturnDate, fine });
      go("payFine");
    }}>
      <h1>Return Book</h1>
      <label>Enter Book Name<select value={serial} onChange={(event) => { setSerial(event.target.value); const next = issues.find((row) => row.serial === event.target.value); setActualReturnDate(next?.returnDate ?? today()); }}><option value="">Select</option>{issues.map((row) => <option key={row.serial} value={row.serial}>{row.itemName}</option>)}</select></label>
      <label>Enter Author<input value={item?.author ?? ""} readOnly /></label>
      <label>Serial No<input value={serial} readOnly /></label>
      <label>Issue Date<input value={issue?.issueDate ?? ""} readOnly /></label>
      <label>Return Date<input type="date" value={actualReturnDate} onChange={(event) => setActualReturnDate(event.target.value)} /></label>
      <label>Remarks<textarea /></label>
      {error && <p className="error">{error}</p>}
      <FormActions go={go} />
    </form>
  );
}

function PayFine({ draft, issues, setIssues, setCatalog, members, setMembers, setReturnHistory, go, logAction }: {
  draft: { serial: string; itemName: string; author: string; issueDate: string; expectedReturnDate: string; actualReturnDate: string; fine: number } | null;
  issues: Issue[];
  setIssues: React.Dispatch<React.SetStateAction<Issue[]>>;
  setCatalog: React.Dispatch<React.SetStateAction<CatalogItem[]>>;
  members: Member[];
  setMembers: React.Dispatch<React.SetStateAction<Member[]>>;
  setReturnHistory: React.Dispatch<React.SetStateAction<ReturnHistory[]>>;
  go: (view: View) => void;
  logAction: (action: string, actor?: string) => void;
}) {
  const issue = draft ? issues.find((row) => row.serial === draft.serial) : issues[0];
  const activeDraft = draft ?? (issue ? { serial: issue.serial, itemName: issue.itemName, author: "", issueDate: issue.issueDate, expectedReturnDate: issue.returnDate, actualReturnDate: today(), fine: Math.max(0, dateDiff(issue.returnDate, today()) * 10) } : null);
  const [finePaid, setFinePaid] = useState(false);
  const [remarks, setRemarks] = useState("");
  const [error, setError] = useState("");
  return (
    <form className="panel form" onSubmit={(event) => {
      event.preventDefault();
      if (!activeDraft) {
        setError("No return transaction is selected.");
        return;
      }
      if (activeDraft.fine > 0 && !finePaid) {
        setError("Pending fine must be marked paid before completing the return.");
        return;
      }
      setIssues((rows) => rows.filter((row) => row.serial !== activeDraft.serial));
      setCatalog((rows) => rows.map((item) => item.serial === activeDraft.serial ? { ...item, stock: item.stock + 1, status: "Available" } : item));
      setMembers(members.map((member) => member.id === issue?.memberId ? { ...member, pendingFine: finePaid ? 0 : member.pendingFine } : member));
      if (issue) setReturnHistory((rows) => [{ ...issue, actualReturnDate: activeDraft.actualReturnDate, fine: activeDraft.fine }, ...rows]);
      logAction(`Returned ${activeDraft.itemName}; fine ${activeDraft.fine}`);
      void remarks;
      go("confirmation");
    }}>
      <h1>Pay Fine</h1>
      <label>Enter Book Name<input value={activeDraft?.itemName ?? ""} readOnly /></label>
      <label>Enter Author<input value={activeDraft?.author ?? ""} readOnly /></label>
      <label>Serial No<input value={activeDraft?.serial ?? ""} readOnly /></label>
      <label>Issue Date<input value={activeDraft?.issueDate ?? ""} readOnly /></label>
      <label>Return Date<input value={activeDraft?.expectedReturnDate ?? ""} readOnly /></label>
      <label>Actual Return Date<input value={activeDraft?.actualReturnDate ?? ""} readOnly /></label>
      <label>Fine Calculated<input value={activeDraft?.fine ?? 0} readOnly /></label>
      <label className="check"><input type="checkbox" checked={finePaid} onChange={(event) => setFinePaid(event.target.checked)} /> Fine Paid</label>
      <label>Remarks<textarea value={remarks} onChange={(event) => setRemarks(event.target.value)} /></label>
      {error && <p className="error">{error}</p>}
      <FormActions go={go} />
    </form>
  );
}

function AddMembership({ setMembers, go }: { setMembers: React.Dispatch<React.SetStateAction<Member[]>>; go: (view: View) => void }) {
  const [form, setForm] = useState({ firstName: "", lastName: "", contact: "", address: "", aadhar: "", startDate: today(), duration: "6" });
  const [error, setError] = useState("");
  const endDate = addDays(form.startDate, form.duration === "6" ? 183 : form.duration === "12" ? 365 : 730);
  return (
    <form className="panel form" onSubmit={(event) => {
      event.preventDefault();
      if (Object.values(form).some((value) => !value)) {
        setError("All membership fields are mandatory.");
        return;
      }
      setMembers((rows) => [...rows, { id: `M${1001 + rows.length}`, firstName: form.firstName, lastName: form.lastName, contact: form.contact, address: form.address, aadhar: form.aadhar, startDate: form.startDate, endDate, status: "Active", pendingFine: 0 }]);
      go("confirmation");
    }}>
      <h1>Add Membership</h1>
      <Text name="First Name" value={form.firstName} setValue={(value) => setForm({ ...form, firstName: value })} />
      <Text name="Last Name" value={form.lastName} setValue={(value) => setForm({ ...form, lastName: value })} />
      <Text name="Contact Number" value={form.contact} setValue={(value) => setForm({ ...form, contact: value })} />
      <Text name="Contact Address" value={form.address} setValue={(value) => setForm({ ...form, address: value })} />
      <Text name="Aadhar Card No" value={form.aadhar} setValue={(value) => setForm({ ...form, aadhar: value })} />
      <label>Start Date<input type="date" value={form.startDate} onChange={(event) => setForm({ ...form, startDate: event.target.value })} /></label>
      <label>End Date<input value={endDate} readOnly /></label>
      <RadioGroup label="Membership" value={form.duration} options={[["6", "Six months"], ["12", "One year"], ["24", "Two years"]]} onChange={(duration) => setForm({ ...form, duration })} />
      {error && <p className="error">{error}</p>}
      <FormActions go={go} />
    </form>
  );
}

function UpdateMembership({ members, setMembers, go }: { members: Member[]; setMembers: React.Dispatch<React.SetStateAction<Member[]>>; go: (view: View) => void }) {
  const [memberId, setMemberId] = useState("");
  const member = members.find((row) => row.id === memberId);
  const [duration, setDuration] = useState("6");
  const [remove, setRemove] = useState(false);
  const [error, setError] = useState("");
  return (
    <form className="panel form" onSubmit={(event) => {
      event.preventDefault();
      if (!member) {
        setError("Membership Number is mandatory and must match an existing member.");
        return;
      }
      setMembers((rows) => rows.map((row) => row.id === memberId ? { ...row, status: remove ? "Inactive" : "Active", endDate: remove ? row.endDate : addDays(row.endDate, duration === "6" ? 183 : duration === "12" ? 365 : 730) } : row));
      go("confirmation");
    }}>
      <h1>Update Membership</h1>
      <label>Membership Number<select value={memberId} onChange={(event) => setMemberId(event.target.value)}><option value="">Select</option>{members.map((row) => <option key={row.id}>{row.id}</option>)}</select></label>
      <label>Start Date<input value={member?.startDate ?? ""} readOnly /></label>
      <label>End Date<input value={member?.endDate ?? ""} readOnly /></label>
      <RadioGroup label="Membership Extn" value={duration} options={[["6", "Six months"], ["12", "One year"], ["24", "Two years"]]} onChange={setDuration} />
      <label className="check"><input type="checkbox" checked={remove} onChange={(event) => setRemove(event.target.checked)} /> Membership Remove</label>
      {error && <p className="error">{error}</p>}
      <FormActions go={go} />
    </form>
  );
}

function AddBook({ setCatalog, go }: { setCatalog: React.Dispatch<React.SetStateAction<CatalogItem[]>>; go: (view: View) => void }) {
  const [form, setForm] = useState({ type: "book", name: "", author: "", category: "Science", date: today(), quantity: "1", cost: "" });
  const [error, setError] = useState("");
  return (
    <form className="panel form" onSubmit={(event) => {
      event.preventDefault();
      if (!form.name || !form.author || !form.category || !form.date || !form.quantity || !form.cost) {
        setError("All book/movie fields are mandatory.");
        return;
      }
      const count = Math.max(1, Number(form.quantity));
      setCatalog((rows) => [
        ...rows,
        ...Array.from({ length: count }, (_, index) => ({
          serial: `${form.category.slice(0, 2).toUpperCase()}${form.type === "book" ? "B" : "M"}${String(rows.length + index + 1).padStart(6, "0")}`,
          type: form.type as "book" | "movie",
          name: form.name,
          author: form.author,
          category: form.category,
          status: "Available" as const,
          stock: 1,
          cost: Number(form.cost),
          procurementDate: form.date
        }))
      ]);
      go("confirmation");
    }}>
      <h1>Add Book/Movie</h1>
      <RadioGroup label="Type" value={form.type} options={[["book", "Book"], ["movie", "Movie"]]} onChange={(type) => setForm({ ...form, type })} />
      <Text name="Book/Movie Name" value={form.name} setValue={(value) => setForm({ ...form, name: value })} />
      <Text name="Author/Creator" value={form.author} setValue={(value) => setForm({ ...form, author: value })} />
      <label>Category<select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>{categories.map((cat) => <option key={cat}>{cat}</option>)}</select></label>
      <label>Date of Procurement<input type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} /></label>
      <Text name="Quantity/Copies" value={form.quantity} setValue={(value) => setForm({ ...form, quantity: value })} />
      <Text name="Cost" value={form.cost} setValue={(value) => setForm({ ...form, cost: value })} />
      {error && <p className="error">{error}</p>}
      <FormActions go={go} />
    </form>
  );
}

function UpdateBook({ catalog, setCatalog, go }: { catalog: CatalogItem[]; setCatalog: React.Dispatch<React.SetStateAction<CatalogItem[]>>; go: (view: View) => void }) {
  const [type, setType] = useState("book");
  const filtered = catalog.filter((item) => item.type === type);
  const [serial, setSerial] = useState("");
  const [status, setStatus] = useState<CatalogItem["status"]>("Available");
  const [date, setDate] = useState(today());
  const [error, setError] = useState("");
  return (
    <form className="panel form" onSubmit={(event) => {
      event.preventDefault();
      if (!serial || !status || !date) {
        setError("All update book/movie fields are mandatory.");
        return;
      }
      setCatalog((rows) => rows.map((item) => item.serial === serial ? { ...item, status, procurementDate: date } : item));
      go("confirmation");
    }}>
      <h1>Update Book/Movie</h1>
      <RadioGroup label="Type" value={type} options={[["book", "Book"], ["movie", "Movie"]]} onChange={setType} />
      <label>Book/Movie Name<select value={serial} onChange={(event) => setSerial(event.target.value)}><option value="">Select</option>{filtered.map((item) => <option key={item.serial} value={item.serial}>{item.name}</option>)}</select></label>
      <label>Serial No<input value={serial} readOnly /></label>
      <label>Status<select value={status} onChange={(event) => setStatus(event.target.value as CatalogItem["status"])}><option>Available</option><option>Issued</option><option>Maintenance</option></select></label>
      <label>Date<input type="date" value={date} onChange={(event) => setDate(event.target.value)} /></label>
      {error && <p className="error">{error}</p>}
      <FormActions go={go} />
    </form>
  );
}

function UserManagement({ users, setUsers, go }: { users: AppUser[]; setUsers: React.Dispatch<React.SetStateAction<AppUser[]>>; go: (view: View) => void }) {
  const [mode, setMode] = useState("new");
  const [name, setName] = useState("");
  const [active, setActive] = useState(true);
  const [admin, setAdmin] = useState(false);
  const [error, setError] = useState("");
  return (
    <form className="panel form" onSubmit={(event) => {
      event.preventDefault();
      if (!name) {
        setError("Name is mandatory.");
        return;
      }
      if (mode === "existing" && !users.some((user) => user.name === name)) {
        setError("Existing user must be selected from current users.");
        return;
      }
setUsers((rows) => 
 mode === "new" 
  ? [...rows, { 
      id: "U" + Date.now(),   // 🔥 ADD THIS
      name, 
      email: name + "@temp.com",
      password: "changeme", 
      active, 
      admin 
    }]
    : rows.map((user) =>
        user.name === name ? { ...user, active, admin } : user
      )
);      go("confirmation");
    }}>
      <h1>User Management</h1>
      <RadioGroup label="Mode" value={mode} options={[["new", "New User"], ["existing", "Existing User"]]} onChange={setMode} />
      <label>Name<input list="users" value={name} onChange={(event) => setName(event.target.value)} /></label>
      <datalist id="users">{users.map((user) => <option key={user.name}>{user.name}</option>)}</datalist>
      <label className="check"><input type="checkbox" checked={active} onChange={(event) => setActive(event.target.checked)} /> Active</label>
      <label className="check"><input type="checkbox" checked={admin} onChange={(event) => setAdmin(event.target.checked)} /> Admin</label>
      {error && <p className="error">{error}</p>}
      <FormActions go={go} />
    </form>
  );
}

function CatalogReport({ title, rows }: { title: string; rows: CatalogItem[] }) {
  return <section className="panel"><div className="section-title"><h1>{title}</h1><button className="ghost" onClick={() => exportCsv(title || "catalog-report", ["Serial No", "Name", "Author", "Category", "Status", "Stock", "Cost", "Procurement Date"], rows.map((row) => [row.serial, row.name, row.author, row.category, row.status, String(row.stock), String(row.cost), row.procurementDate]))}>Export CSV</button></div><DataTable headers={["Serial No", "Name", "Author Name", "Category", "Status", "Stock", "Cost", "Procurement Date"]} rows={rows.map((row) => [row.serial, row.name, row.author, row.category, row.status, String(row.stock), String(row.cost), row.procurementDate])} /></section>;
}

function MembershipReport({ members }: { members: Member[] }) {
  return <section className="panel"><h1>List of Active Memberships</h1><DataTable headers={["Membership Id", "Name of Member", "Contact Number", "Contact Address", "Aadhar Card No", "Start Date", "End Date", "Status", "Amount Pending"]} rows={members.map((row) => [row.id, `${row.firstName} ${row.lastName}`, row.contact, row.address, row.aadhar, row.startDate, row.endDate, row.status, String(row.pendingFine)])} /></section>;
}

function IssueReport({ title, rows }: { title: string; rows: Issue[] }) {
  return <section className="panel"><h1>{title}</h1><DataTable headers={["Serial No Book/Movie", "Name of Book/Movie", "Membership Id", "Date of Issue", "Date of return"]} rows={rows.map((row) => [row.serial, row.itemName, row.memberId, row.issueDate, row.returnDate])} /></section>;
}

function OverdueReport({ issues }: { issues: Issue[] }) {
  const rows = issues.filter((row) => row.returnDate < today());
  return <section className="panel"><h1>Overdue Returns</h1><DataTable headers={["Serial No Book", "Name of Book", "Membership Id", "Date of Issue", "Date of return", "Fine Calculations"]} rows={rows.map((row) => [row.serial, row.itemName, row.memberId, row.issueDate, row.returnDate, String(Math.max(0, dateDiff(row.returnDate, today()) * 10))])} /></section>;
}

function RequestReport({ rows, setRequests, logAction }: { rows: RequestRow[]; setRequests: React.Dispatch<React.SetStateAction<RequestRow[]>>; logAction: (action: string, actor?: string) => void }) {
  const decide = (id: string, status: RequestRow["status"]) => {
    setRequests((items) => items.map((item) => item.id === id ? { ...item, status, fulfilledDate: status === "Approved" ? today() : item.fulfilledDate } : item));
    logAction(`${status} issue request ${id}`);
  };
  return (
    <section className="panel">
      <div className="section-title">
        <h1>Issue Requests</h1>
        <button className="ghost" onClick={() => exportCsv("issue-requests", ["Membership Id", "Name", "Requested Date", "Status", "Fulfilled Date"], rows.map((row) => [row.memberId, row.itemName, row.requestedDate, row.status, row.fulfilledDate || ""]))}>Export CSV</button>
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Membership Id</th><th>Name of Book/Movie</th><th>Requested Date</th><th>Status</th><th>Request Fulfilled Date</th><th>Actions</th></tr></thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{row.memberId}</td><td>{row.itemName}</td><td>{row.requestedDate}</td><td><StatusBadge status={row.status} /></td><td>{row.fulfilledDate || "-"}</td>
                <td><div className="row-actions"><button className="ghost" disabled={row.status !== "Pending"} onClick={() => decide(row.id, "Approved")}>Approve</button><button className="danger" disabled={row.status !== "Pending"} onClick={() => decide(row.id, "Rejected")}>Reject</button></div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function DataTable({ headers, rows }: { headers: string[]; rows: string[][] }) {
  return (
    <div className="table-wrap">
      <table>
        <thead><tr>{headers.map((header) => <th key={header}>{header}</th>)}</tr></thead>
        <tbody>
          {rows.length ? rows.map((row, index) => <tr key={index}>{row.map((cell, cellIndex) => <td key={cellIndex}>{isBadgeValue(cell) ? <StatusBadge status={cell} /> : cell}</td>)}</tr>) : <tr><td colSpan={headers.length} className="empty-cell">No records found.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

function isBadgeValue(value: string) {
  return ["Available", "Issued", "Maintenance", "Active", "Inactive", "Pending"].includes(value);
}

function StatusBadge({ status }: { status: string }) {
  const normalized = status.toLowerCase().replace(/\s+/g, "-");
  return <span className={`status status-${normalized}`}>{status}</span>;
}

function Text({ name, value, setValue }: { name: string; value: string; setValue: (value: string) => void }) {
  return <label>{name}<input value={value} onChange={(event) => setValue(event.target.value)} /></label>;
}

function RadioGroup({ label, value, options, onChange }: { label: string; value: string; options: [string, string][]; onChange: (value: string) => void }) {
  return (
    <fieldset>
      <legend>{label}</legend>
      {options.map(([optionValue, labelText]) => (
        <label className="radio" key={optionValue}><input type="radio" name={label} checked={value === optionValue} onChange={() => onChange(optionValue)} /> {labelText}</label>
      ))}
    </fieldset>
  );
}

function FormActions({ go }: { go: (view: View) => void }) {
  return <div className="actions"><button type="submit">Confirm</button><button type="button" className="secondary" onClick={() => go("cancel")}>Cancel</button></div>;
}

function FooterNav({ go, role }: { go: (view: AppView) => void; role: Role | null; home: () => void; logout: () => void }) {
  if (!role) return null;
  if (role === "user") {
    return (
      <nav className="side-nav">
        <button onClick={() => go("browseBooks")}><Search size={16} />Browse</button>
        <button onClick={() => go("myBooks")}><BookOpen size={16} />My Books</button>
        <button onClick={() => go("wishlist")}><Heart size={16} />Wishlist</button>
        <button onClick={() => go("notifications")}><Bell size={16} />Alerts</button>
        <button onClick={() => go("profile")}><Users size={16} />Profile</button>
      </nav>
    );
  }
  return (
    <nav className="side-nav">
      <button onClick={() => go("adminBooks")}><BookOpen size={16} />Books</button>
      <button onClick={() => go("adminUsers")}><UserCog size={16} />Users</button>
      <button onClick={() => go("transactions")}><ClipboardList size={16} />Issue/Return</button>
      <button onClick={() => go("adminFines")}><BadgeIndianRupee size={16} />Fines</button>
      <button onClick={() => go("adminAnalytics")}><Table2 size={16} />Analytics</button>
      <button onClick={() => go("adminNotifications")}><Bell size={16} />Reminders</button>
    </nav>
  );
}

function Message({ title, actionLabel, onAction }: { title: string; actionLabel: string; onAction: () => void }) {
  return <section className="panel message"><CheckCircle2 size={42} /><h1>{title}</h1><button onClick={onAction}>{actionLabel}</button></section>;
}

createRoot(document.getElementById("root")!).render(<App />);
