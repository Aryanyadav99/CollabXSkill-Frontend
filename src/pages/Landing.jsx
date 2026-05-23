import { Link } from "react-router-dom";
import { ArrowRight, CircleUserRound, MessageSquareMore, Rocket, ShieldCheck, Sparkles, Users } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const features = [
	{
		icon: Users,
		title: "Skill matching",
		copy: "Find builders by domain, stack, and vibe.",
	},
	{
		icon: MessageSquareMore,
		title: "Collab actions",
		copy: "Skip, collab, or send a super note.",
	},
	{
		icon: Sparkles,
		title: "Chat",
		copy: "Jump into conversations when it fits.",
	},
];

const stats = [
	{ label: "Smart matching", value: "01" },
	{ label: "Premium UI", value: "02" },
	{ label: "Fast onboarding", value: "03" },
];

const Landing = () => {
	const { user } = useAuth();

	return (
		<div className="relative min-h-screen overflow-hidden bg-[#f1ebff] text-slate-900">
			<div className="pointer-events-none absolute inset-0 opacity-80 [background-image:radial-gradient(circle_at_top_left,_rgba(124,58,237,0.08),_transparent_28%),radial-gradient(circle_at_bottom_right,_rgba(232,121,249,0.06),_transparent_24%)]" />

			<header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-5 py-6 md:px-8">
				<Link to="/" className="flex items-center gap-3">
					<span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#6d28d9] text-white shadow-[0_15px_35px_rgba(109,40,217,0.2)]">
						<Sparkles className="h-5 w-5" />
					</span>
					<div>
						<p className="brand-2d text-sm uppercase tracking-[0.35em]">CollabXSkill</p>
						<h1 className="text-lg font-semibold text-slate-900">Build together, faster</h1>
					</div>
				</Link>

				<div className="flex items-center gap-3">
					<Link to="/login" className="rounded-full border border-[#d6c9ff] bg-[#f8f3ff] px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-[#f2e8ff]">
						Login
					</Link>
					<Link to="/register" className="rounded-full bg-[#6d28d9] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_12px_28px_rgba(109,40,217,0.2)] transition hover:bg-[#5b21b6]">
						Get started
					</Link>
				</div>
			</header>

			<main className="relative z-10 mx-auto grid max-w-7xl gap-10 px-5 pb-16 pt-6 md:grid-cols-[1.05fr_0.95fr] md:px-8 md:pb-20 md:pt-12">
				<section className="flex flex-col justify-center">
					<div className="mb-6 inline-flex w-fit items-center gap-2 rounded-full border border-[#d6c9ff] bg-[#f8f3ff] px-4 py-2 text-sm text-slate-600 shadow-sm">
						<Rocket className="h-4 w-4 text-[#7c3aed]" />
						Skill-based collaboration platform
					</div>

					<h2 className="max-w-3xl text-5xl font-black leading-[1.02] tracking-tight text-slate-900 md:text-7xl">
						Find your next{" "}
						<span className="text-[#6d28d9]">developer partner</span>.
					</h2>

					<p className="mt-6 max-w-2xl text-base leading-8 text-slate-600 md:text-lg">
						Login, create a profile, and discover people who match your skills.
					</p>

					<div className="mt-8 flex flex-wrap gap-4">
						<Link
							to={user ? "/discover" : "/login"}
							className="inline-flex items-center gap-2 rounded-full bg-[#6d28d9] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_12px_28px_rgba(109,40,217,0.2)] transition hover:bg-[#5b21b6]"
						>
							{user ? "Continue to app" : "Login to continue"}
							<ArrowRight className="h-4 w-4" />
						</Link>
						<Link to="/register" className="inline-flex items-center gap-2 rounded-full border border-[#d6c9ff] bg-[#f8f3ff] px-6 py-3.5 text-sm font-semibold text-slate-700 transition hover:bg-[#f2e8ff]">
							Create account
						</Link>
					</div>

					<div className="mt-10 grid max-w-2xl grid-cols-3 gap-3">
						{stats.map((stat) => (
							<div key={stat.label} className="rounded-[1.5rem] border border-[#d6c9ff] bg-[#f8f3ff] p-4 shadow-sm">
								<p className="text-2xl font-bold text-slate-900">{stat.value}</p>
								<p className="mt-1 text-xs uppercase tracking-[0.25em] text-slate-400">{stat.label}</p>
							</div>
						))}
					</div>
				</section>

				<section className="relative">
					<div className="absolute -left-10 top-10 h-32 w-32 rounded-full bg-[#c4b5fd]/40 blur-3xl" />
					<div className="absolute -right-10 bottom-0 h-40 w-40 rounded-full bg-[#e9d5ff]/50 blur-3xl" />
					<div className="relative overflow-hidden rounded-[2rem] border border-[#d6c9ff] bg-[#f8f3ff] p-4 shadow-[0_30px_120px_rgba(15,23,42,0.1)] backdrop-blur-xl">
						<div className="rounded-[1.5rem] border border-[#e5dbff] bg-[#fdfbff] p-4">
							<div className="mb-4 flex items-center justify-between">
								<div>
									<p className="text-xs uppercase tracking-[0.3em] text-slate-400">Featured profile vibe</p>
									<h3 className="mt-1 text-xl font-semibold text-slate-900">Workspace preview</h3>
								</div>
								<div className="rounded-full bg-[#6d28d9] px-3 py-1 text-xs font-semibold text-white">Live</div>
							</div>

							<div className="overflow-hidden rounded-[1.25rem] border border-[#e5dbff] bg-[#efe8ff]">
								<img src="/8727637.jpg" alt="Premium UI inspiration" className="h-72 w-full object-cover" />
							</div>

							<div className="mt-4 grid gap-3 sm:grid-cols-2">
								<div className="rounded-2xl border border-[#e5dbff] bg-[#f8f3ff] p-4">
									<CircleUserRound className="h-5 w-5 text-[#7c3aed]" />
									<p className="mt-3 text-sm font-semibold text-slate-900">Profile menu</p>
									<p className="mt-1 text-sm text-slate-500">Top-right avatar dropdown on app screens.</p>
								</div>
								<div className="rounded-2xl border border-[#e5dbff] bg-[#f8f3ff] p-4">
									<Sparkles className="h-5 w-5 text-[#7c3aed]" />
									<p className="mt-3 text-sm font-semibold text-slate-900">Fast onboarding</p>
									<p className="mt-1 text-sm text-slate-500">A clean start before discover.</p>
								</div>
							</div>
						</div>
					</div>
				</section>
			</main>

			<section className="relative z-10 mx-auto max-w-7xl px-5 pb-20 md:px-8">
				<div className="grid gap-4 md:grid-cols-3">
					{features.map((feature) => {
						const Icon = feature.icon;
						return (
							<div key={feature.title} className="rounded-[1.75rem] border border-[#d6c9ff] bg-[#f8f3ff] p-6 shadow-sm backdrop-blur">
								<div className="mb-4 inline-flex rounded-2xl bg-[#efe8ff] p-3">
									<Icon className="h-6 w-6 text-[#6d28d9]" />
								</div>
								<h3 className="text-lg font-semibold text-slate-900">{feature.title}</h3>
								<p className="mt-2 text-sm leading-7 text-slate-500">{feature.copy}</p>
							</div>
						);
					})}
				</div>
			</section>
		</div>
	);
};

export default Landing;

