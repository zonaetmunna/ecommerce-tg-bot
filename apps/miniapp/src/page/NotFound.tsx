import { useNavigate } from 'react-router-dom';
import useStore from '../store';

const NotFound = () => {
	const navigate = useNavigate();
	const theme = useStore((state) => state.theme);

	const handleGoHome = () => {
		navigate('/');
	};

	return (
		<div
			className={`min-h-screen flex flex-col justify-center items-center ${
				theme === 'light'
					? 'text-white bg-custom-dark-gradient border-gray-dark'
					: 'text-black bg-gray-light border-[#ffff]'
			}`}>
			<div className='text-center p-8 rounded-2xl shadow-md border'>
				<h1 className='text-6xl font-bold mb-4'>404</h1>
				<p className='text-xl mb-8'>Oops! The page you are looking for doesn't exist.</p>
				<button
					onClick={handleGoHome}
					className={`px-6 py-3 rounded-full transition-colors font-semibold ${
						theme === 'light'
							? 'bg-yellow-deep text-black-light hover:bg-opacity-80'
							: 'bg-blatext-black-light text-yellow-deep hover:bg-opacity-90'
					}`}>
					Go Back Home
				</button>
			</div>
		</div>
	);
};

export default NotFound;
