export type IInviewOffset = Array<number | string> | number | string;

export interface IInviewParts {
	top: boolean;
	right: boolean;
	bottom: boolean;
	left: boolean;
}

export interface IInviewPercentage {
	vertical: number;
	horizontal: number;
}

export interface IInviewEvent {
	status: boolean;
	data?: unknown;
	isClipped: boolean;
	isOutsideView: boolean;
	parts: IInviewParts;
	inViewPercentage: IInviewPercentage;
}

export interface IInviewItemData {
	id?: unknown;
	data?: unknown;
}

export interface IInviewContainerEvent {
	inview: IInviewItemData[];
	direction: 'up' | 'down';
}

export interface IInviewBestMatchEvent extends IInviewItemData {
	direction: 'up' | 'down';
}

export interface IUseInviewOptions {
	offset?: IInviewOffset;
	viewPortOffset?: IInviewOffset;
	scrollElement?: HTMLElement;
	lazy?: boolean;
	tooLazy?: boolean;
	triggerOnInit?: boolean;
	data?: unknown;
}
