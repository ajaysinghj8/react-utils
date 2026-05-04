import React, { useState, useEffect, useRef } from 'react';

export interface ICountDownProps {
	seconds: number;
	onComplete?: () => void;
}

const CountDown: React.FC<ICountDownProps> = ({ seconds, onComplete }) => {
	const [remaining, setRemaining] = useState(seconds);
	const onCompleteRef = useRef(onComplete);
	onCompleteRef.current = onComplete;

	useEffect(() => {
		setRemaining(seconds);
	}, [seconds]);

	useEffect(() => {
		if (remaining <= 0) {
			onCompleteRef.current?.();
			return;
		}
		const id = setTimeout(() => setRemaining(r => r - 1), 1000);
		return () => clearTimeout(id);
	}, [remaining]);

	const mm = String(Math.floor(remaining / 60)).padStart(2, '0');
	const ss = String(remaining % 60).padStart(2, '0');

	return <>{`${mm}:${ss}`}</>;
};

export default React.memo(CountDown);
