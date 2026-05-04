import React from 'react';

const EmptyField: React.FC = () => {
	return <span style={{ color: '#b1b2b4' }}>N/A</span>;
};

export default React.memo(EmptyField);
