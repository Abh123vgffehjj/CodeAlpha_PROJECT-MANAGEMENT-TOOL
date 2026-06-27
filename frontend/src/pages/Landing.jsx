import { Link } from 'react-router-dom';

const features = [
  { icon: '📋', title: 'Project Management', desc: 'Create and organize projects with ease.' },
  { icon: '✅', title: 'Task Tracking', desc: 'Kanban board with To Do, In Progress, and Done.' },
  { icon: '👥', title: 'Team Collaboration', desc: 'Invite members and assign tasks in real-time.' },
  { icon: '🔔', title: 'Live Notifications', desc: 'Instant alerts via Socket.io WebSockets.' },
  { icon: '💬', title: 'Comments', desc: 'Discuss tasks with timestamped comments.' },
  { icon: '📊', title: 'Dashboard', desc: 'Visual stats for all your projects and tasks.' },
];

const Landing = () => (
  <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-950 to-gray-900 text-white">
    {/* Navbar */}
    <nav className="flex items-center justify-between px-6 py-4 max-w-6xl mx-auto">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center font-bold text-sm">T</div>
        <span className="text-xl font-bold">TaskFlow</span>
      </div>
      <div className="flex gap-3">
        <Link to="/login" className="px-4 py-2 text-sm font-medium text-gray-300 hover:text-white transition-colors">
          Login
        </Link>
        <Link to="/register" className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition-colors">
          Get Started
        </Link>
      </div>
    </nav>

    {/* Hero */}
    <section className="text-center px-6 py-20 max-w-4xl mx-auto">
      <span className="inline-block bg-blue-500/20 text-blue-300 text-sm font-medium px-4 py-1.5 rounded-full mb-6 border border-blue-500/30">
        🚀 Open Source Project Management
      </span>
      <h1 className="text-5xl md:text-6xl font-extrabold mb-6 leading-tight">
        Manage Projects{' '}
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">
          Effortlessly
        </span>
      </h1>
      <p className="text-gray-400 text-lg md:text-xl mb-10 max-w-2xl mx-auto">
        TaskFlow is a collaborative project management tool. Track tasks, coordinate teams, and ship faster — all in one place.
      </p>
      <div className="flex gap-4 justify-center flex-wrap">
        <Link to="/register" className="px-8 py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-semibold transition-colors text-lg">
          Start for Free
        </Link>
        <Link to="/login" className="px-8 py-3 bg-white/10 hover:bg-white/20 rounded-xl font-semibold transition-colors text-lg border border-white/20">
          Sign In
        </Link>
      </div>
    </section>

    {/* Features */}
    <section className="px-6 py-16 max-w-6xl mx-auto">
      <h2 className="text-3xl font-bold text-center mb-12">Everything you need</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((f) => (
          <div key={f.title} className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-colors">
            <div className="text-3xl mb-4">{f.icon}</div>
            <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
            <p className="text-gray-400 text-sm">{f.desc}</p>
          </div>
        ))}
      </div>
    </section>

    {/* Footer */}
    <footer className="text-center py-8 text-gray-500 text-sm border-t border-white/10">
      <p>Built with ❤️ using MERN Stack · <Link to="/register" className="text-blue-400 hover:underline">Get Started</Link></p>
    </footer>
  </div>
);

export default Landing;
