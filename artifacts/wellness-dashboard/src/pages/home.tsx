import { Link } from "wouter";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  ArrowRight, Activity, Brain, Droplets, Zap, Star,
  Shield, TrendingUp, Heart, CheckCircle2, ChevronRight,
} from "lucide-react";

const FEATURES = [
  {
    icon: Activity,
    color: "from-emerald-500 to-teal-500",
    glow: "shadow-emerald-500/20",
    title: "AI Health Insights",
    desc: "Personalized daily protocols driven by your real biometric data — not generic advice.",
  },
  {
    icon: Brain,
    color: "from-violet-500 to-purple-600",
    glow: "shadow-violet-500/20",
    title: "Predictive Analytics",
    desc: "See health risks before they happen. VitalFlow predicts acne flares, burnout, and gut issues 3–7 days early.",
  },
  {
    icon: TrendingUp,
    color: "from-blue-500 to-indigo-500",
    glow: "shadow-blue-500/20",
    title: "Correlation Engine",
    desc: "Discover exactly which foods, habits, and sleep patterns drive your best and worst days.",
  },
  {
    icon: Droplets,
    color: "from-cyan-500 to-sky-500",
    glow: "shadow-cyan-500/20",
    title: "Deep Body Tracking",
    desc: "Gut health, skin vitality, sleep quality, habits, and fitness — unified in one score.",
  },
  {
    icon: Heart,
    color: "from-rose-500 to-pink-500",
    glow: "shadow-rose-500/20",
    title: "AI Wellness Coach",
    desc: "Chat with an AI coach that knows your real health data — not a chatbot, a genuine advisor.",
  },
  {
    icon: Zap,
    color: "from-amber-500 to-orange-500",
    glow: "shadow-amber-500/20",
    title: "Habit Intelligence",
    desc: "Track streaks, get nudges, and see exactly how your habits compound over time.",
  },
];

const STATS = [
  { value: "10+",  label: "Health metrics tracked" },
  { value: "14",   label: "Day free trial" },
  { value: "95%",  label: "User satisfaction" },
  { value: "3x",   label: "Faster health improvements" },
];

const TESTIMONIALS = [
  {
    quote: "VitalFlow helped me figure out that gluten was the cause of my weekend bloating. The correlation engine is mind-blowing.",
    name: "Sarah M.",
    role: "Biohacker",
    rating: 5,
  },
  {
    quote: "My gut health score went from 42 to 79 in 6 weeks just by following the AI coach recommendations.",
    name: "Marcus T.",
    role: "Performance Coach",
    rating: 5,
  },
  {
    quote: "This is the app I always wished existed. It's like having a brilliant doctor friend who actually knows your data.",
    name: "Dr. Julia K.",
    role: "Integrative Medicine",
    rating: 5,
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" as const } },
};

export default function Home() {
  const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

  return (
    <div className="min-h-[100dvh] bg-background text-foreground flex flex-col font-sans overflow-x-hidden">

      {/* Navbar */}
      <header className="fixed inset-x-0 top-0 z-50 border-b border-white/5 bg-background/80 backdrop-blur-xl">
        <nav className="flex items-center justify-between px-6 py-4 lg:px-8 max-w-7xl mx-auto">
          <div className="flex items-center gap-2.5">
            <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-md shadow-emerald-500/25">
              <svg width="18" height="18" viewBox="0 0 40 40" fill="none">
                <path d="M12 20C12 15.5817 15.5817 12 20 12C24.4183 12 28 15.5817 28 20" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
                <circle cx="20" cy="20" r="3" fill="white"/>
                <path d="M14 26C15.5 24 18 24 20 26C22 28 24.5 28 26 26" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
              </svg>
            </div>
            <span className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-teal-300">VitalFlow</span>
          </div>

          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <a href="#testimonials" className="hover:text-foreground transition-colors">Reviews</a>
            <Link href="/pricing" className="hover:text-foreground transition-colors">Pricing</Link>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/sign-in" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors hidden sm:block">
              Log in
            </Link>
            <Link href="/sign-up">
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-md shadow-primary/20 rounded-full px-5 h-9 text-sm">
                Start free trial
              </Button>
            </Link>
          </div>
        </nav>
      </header>

      <main className="flex-1 pt-16">

        {/* ── Hero ── */}
        <section className="relative isolate min-h-[90vh] flex items-center">
          {/* Background */}
          <div className="absolute inset-0 -z-10">
            <div className="absolute inset-0 bg-gradient-to-b from-emerald-950/30 via-background to-background" />
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[600px] bg-gradient-to-b from-emerald-500/10 to-transparent blur-3xl" />
            <div className="absolute top-1/4 right-0 w-[400px] h-[400px] bg-violet-500/5 blur-3xl rounded-full" />
          </div>

          <div className="max-w-7xl mx-auto px-6 lg:px-8 w-full py-20">
            <div className="grid lg:grid-cols-2 gap-16 items-center">

              {/* Left — copy */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.7, ease: "easeOut" }}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.1 }}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold mb-6"
                >
                  <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                  Precision Wellness Platform
                </motion.div>

                <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight text-foreground leading-[1.05] mb-6">
                  Understand<br />
                  your body.<br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400">
                    Master your<br />wellness.
                  </span>
                </h1>

                <p className="text-lg text-muted-foreground leading-relaxed mb-8 max-w-xl">
                  VitalFlow is the premium AI health intelligence platform for the serious optimizer.
                  Track every biomarker, uncover hidden patterns, and get coached toward peak health.
                </p>

                <div className="flex flex-col sm:flex-row gap-3 mb-10">
                  <Link href="/sign-up">
                    <Button
                      size="lg"
                      className="h-12 px-8 text-base bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/25 rounded-full transition-all hover:shadow-primary/40 hover:scale-105 w-full sm:w-auto"
                    >
                      Start 14-day free trial
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                  </Link>
                  <Link href="/pricing">
                    <Button
                      size="lg"
                      variant="outline"
                      className="h-12 px-8 text-base rounded-full border-border/60 hover:border-primary/40 w-full sm:w-auto"
                    >
                      View pricing
                    </Button>
                  </Link>
                </div>

                {/* Trust badges */}
                <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <Shield className="h-3.5 w-3.5 text-emerald-400" />
                    No credit card required
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    Cancel anytime
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
                    <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
                    <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
                    <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
                    <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
                    <span className="ml-1">Loved by 1,000+ users</span>
                  </div>
                </div>
              </motion.div>

              {/* Right — visual */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.7, delay: 0.2, ease: "easeOut" }}
                className="relative"
              >
                <div className="relative rounded-2xl bg-card/40 backdrop-blur-md border border-white/10 p-2 shadow-2xl shadow-emerald-900/20 overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-tr from-emerald-500/5 via-transparent to-violet-500/5" />
                  <img
                    src={`${basePath}/hero.png`}
                    alt="VitalFlow Dashboard"
                    className="rounded-xl w-full object-cover border border-white/5"
                  />
                </div>

                {/* Floating cards */}
                <motion.div
                  initial={{ opacity: 0, x: -20, y: 10 }}
                  animate={{ opacity: 1, x: 0, y: 0 }}
                  transition={{ delay: 0.6 }}
                  className="absolute -left-8 top-12 bg-card/90 backdrop-blur-xl border border-white/10 p-4 rounded-2xl shadow-xl"
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-xs font-medium text-muted-foreground">Gut Score</span>
                  </div>
                  <div className="text-2xl font-black text-emerald-400">
                    9.2<span className="text-sm text-muted-foreground font-normal">/10</span>
                  </div>
                  <p className="text-[10px] text-emerald-400/70 mt-1">+0.8 this week</p>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: 20, y: 10 }}
                  animate={{ opacity: 1, x: 0, y: 0 }}
                  transition={{ delay: 0.8 }}
                  className="absolute -right-8 bottom-16 bg-card/90 backdrop-blur-xl border border-white/10 p-4 rounded-2xl shadow-xl"
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="h-2 w-2 rounded-full bg-teal-400 animate-pulse" />
                    <span className="text-xs font-medium text-muted-foreground">Streak</span>
                  </div>
                  <div className="text-2xl font-black text-teal-400">
                    14<span className="text-sm text-muted-foreground font-normal"> Days</span>
                  </div>
                  <p className="text-[10px] text-teal-400/70 mt-1">Personal best!</p>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* ── Stats ── */}
        <section className="border-y border-border/40 bg-card/30">
          <div className="max-w-5xl mx-auto px-6 lg:px-8 py-12">
            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              className="grid grid-cols-2 md:grid-cols-4 gap-8"
            >
              {STATS.map((s, i) => (
                <motion.div key={i} variants={itemVariants} className="text-center">
                  <div className="text-4xl font-black text-foreground mb-1">{s.value}</div>
                  <div className="text-sm text-muted-foreground">{s.label}</div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* ── Features ── */}
        <section id="features" className="py-24">
          <div className="max-w-7xl mx-auto px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <p className="text-sm font-semibold text-primary mb-3 tracking-widest uppercase">Everything you need</p>
              <h2 className="text-4xl font-black text-foreground mb-4">
                Built for serious health optimization
              </h2>
              <p className="text-muted-foreground max-w-xl mx-auto">
                VitalFlow goes beyond basic tracking. It's an intelligence layer that reveals the hidden connections in your health data.
              </p>
            </motion.div>

            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-100px" }}
              className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {FEATURES.map((feature, i) => (
                <motion.div
                  key={i}
                  variants={itemVariants}
                  className="group relative p-6 rounded-2xl border border-border/60 bg-card/60 hover:border-primary/30 hover:bg-card/80 transition-all duration-300 cursor-default"
                >
                  <div className={`h-12 w-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center shadow-lg ${feature.glow} mb-4 group-hover:scale-110 transition-transform duration-300`}>
                    <feature.icon className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="text-base font-bold text-foreground mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{feature.desc}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* ── Testimonials ── */}
        <section id="testimonials" className="py-24 bg-card/20">
          <div className="max-w-6xl mx-auto px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-14"
            >
              <p className="text-sm font-semibold text-primary mb-3 tracking-widest uppercase">Real results</p>
              <h2 className="text-4xl font-black text-foreground">Users love VitalFlow</h2>
            </motion.div>

            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              className="grid md:grid-cols-3 gap-6"
            >
              {TESTIMONIALS.map((t, i) => (
                <motion.div
                  key={i}
                  variants={itemVariants}
                  className="p-6 rounded-2xl border border-border/60 bg-card/60"
                >
                  <div className="flex items-center gap-0.5 mb-4">
                    {[...Array(t.rating)].map((_, j) => (
                      <Star key={j} className="h-4 w-4 text-amber-400 fill-amber-400" />
                    ))}
                  </div>
                  <p className="text-sm text-foreground leading-relaxed mb-4 italic">"{t.quote}"</p>
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
                      {t.name[0]}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">{t.name}</p>
                      <p className="text-xs text-muted-foreground">{t.role}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* ── CTA ── */}
        <section className="py-24">
          <div className="max-w-3xl mx-auto px-6 lg:px-8 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-4xl md:text-5xl font-black text-foreground mb-4">
                Your best health starts<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">today.</span>
              </h2>
              <p className="text-muted-foreground mb-8">
                Join thousands of health optimizers using VitalFlow to decode their body and unlock peak performance.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link href="/sign-up">
                  <Button
                    size="lg"
                    className="h-12 px-8 text-base bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/25 rounded-full hover:scale-105 transition-all"
                  >
                    Start free — no card needed
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
                <Link href="/pricing">
                  <Button size="lg" variant="outline" className="h-12 px-8 text-base rounded-full border-border/60">
                    View plans
                    <ChevronRight className="ml-1 h-4 w-4" />
                  </Button>
                </Link>
              </div>
              <p className="mt-4 text-xs text-muted-foreground">14-day free trial · Cancel anytime · 30-day money-back guarantee</p>
            </motion.div>
          </div>
        </section>

        {/* ── Footer ── */}
        <footer className="border-t border-border/40 py-8">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="h-6 w-6 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
                <svg width="14" height="14" viewBox="0 0 40 40" fill="none">
                  <path d="M12 20C12 15.5817 15.5817 12 20 12C24.4183 12 28 15.5817 28 20" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
                  <circle cx="20" cy="20" r="3" fill="white"/>
                  <path d="M14 26C15.5 24 18 24 20 26C22 28 24.5 28 26 26" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
                </svg>
              </div>
              <span className="text-sm font-bold text-foreground">VitalFlow</span>
            </div>
            <p className="text-xs text-muted-foreground">
              © {new Date().getFullYear()} VitalFlow. All rights reserved. · Built for your health.
            </p>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <Link href="/pricing" className="hover:text-foreground transition-colors">Pricing</Link>
              <Link href="/sign-in" className="hover:text-foreground transition-colors">Login</Link>
            </div>
          </div>
        </footer>

      </main>
    </div>
  );
}
