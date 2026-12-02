import { Camera } from 'lucide-react';

const App = () => {
	return (
		<main
			id="app-root"
			className="flex min-h-screen items-center justify-center bg-neutral-950 p-6 text-white"
		>
			<div
				data-testid="setup-ready"
				className="flex flex-col items-center gap-3 text-center"
			>
				<Camera
					size={32}
					className="text-red-600"
				/>
				<h1 className="text-2xl font-bold tracking-tight">EMYU BERFOTO</h1>
			</div>
		</main>
	);
};

export default App;
