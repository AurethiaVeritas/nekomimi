import {
	useCallback,
	useLayoutEffect,
	useRef,
	useState,
	type KeyboardEvent,
	type PointerEvent,
} from "react";
import { usePlayer } from "./PlayerContext";
import { useI18n } from "../lib/i18n";

const EDGE = 40;
const SCROLL_STEP = 8;

type Drag = {
	pointerId: number;
	from: number;
	to: number;
	y: number;
	startY: number;
	startScroll: number;
	row: HTMLElement;
	centers: number[];
	height: number;
};

export function useQueueReorder(open: boolean) {
	const { queue, moveItem } = usePlayer();
	const { t } = useI18n();
	const listRef = useRef<HTMLDivElement>(null);
	const active = useRef<Drag | null>(null);
	const [preview, setPreview] = useState<Pick<
		Drag,
		"from" | "to" | "height"
	> | null>(null);
	const [announcement, setAnnouncement] = useState("");
	const landing = useRef<number[] | null>(null);

	// Rows are keyed by slot. Carry each track's visible position to its new
	// slot, including any unfinished slide when the pointer is released.
	useLayoutEffect(() => {
		const tops = landing.current;
		landing.current = null;
		if (!tops || !listRef.current) return;
		const rows = Array.from(listRef.current.children);
		const offsets = rows.map(
			(row, i) => tops[i] - row.getBoundingClientRect().top,
		);
		offsets.forEach((offset, i) => {
			if (offset)
				rows[i].animate(
					[{ transform: `translateY(${offset}px)` }, { transform: "none" }],
					{ duration: 190, easing: "cubic-bezier(.2,.8,.2,1)" },
				);
		});
	}, [queue, preview]);

	function move(from: number, to: number) {
		const list = listRef.current;
		if (!list) return;
		if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
			const tops = Array.from(
				list.children,
				(row) => row.getBoundingClientRect().top,
			);
			const [top] = tops.splice(from, 1);
			tops.splice(to, 0, top);
			landing.current = tops;
		}
		if (from !== to) {
			moveItem(from, to);
			setAnnouncement(`${t("Moved to position")} ${to + 1}`);
		}
	}

	const reset = useCallback(() => {
		active.current?.row.style.removeProperty("transform");
		active.current = null;
		setPreview(null);
	}, []);

	useLayoutEffect(() => {
		reset();
	}, [open, queue, reset]);

	// Measure unshifted slots once. Transformed rows must never influence
	// hit testing, even as the list scrolls beneath a stationary pointer.
	const update = useCallback((drag: Drag, list: HTMLElement) => {
		const centers = drag.centers;
		const origin = centers[drag.from];
		const delta = drag.y - drag.startY + list.scrollTop - drag.startScroll;
		const center = Math.max(
			centers[0],
			Math.min(origin + delta, centers[centers.length - 1]),
		);
		drag.row.style.transform = `translateY(${center - origin}px)`;
		let to = drag.to;
		while (to > 0 && center < (centers[to] + centers[to - 1]) / 2) to--;
		while (
			to < centers.length - 1 &&
			center > (centers[to] + centers[to + 1]) / 2
		)
			to++;
		if (to !== drag.to) {
			drag.to = to;
			setPreview({ from: drag.from, to, height: drag.height });
		}
	}, []);

	const dragging = preview !== null;
	useLayoutEffect(() => {
		if (!dragging) return;
		let frame: number;
		function tick() {
			const drag = active.current;
			const list = listRef.current;
			if (!drag || !list) return;
			const bounds = list.getBoundingClientRect();
			if (drag.y < bounds.top + EDGE) list.scrollTop -= SCROLL_STEP;
			else if (drag.y > bounds.bottom - EDGE) list.scrollTop += SCROLL_STEP;
			update(drag, list);
			frame = requestAnimationFrame(tick);
		}
		frame = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(frame);
	}, [dragging, update]);

	function start(event: PointerEvent<HTMLButtonElement>, from: number) {
		const list = listRef.current;
		if (!list || event.button !== 0 || active.current) return;
		// A captured handle stays hovered through pointerup, even after its
		// slot has been filled by another track. Keep capture off the rows.
		list.setPointerCapture(event.pointerId);
		const rows = Array.from(list.children) as HTMLElement[];
		for (const row of rows) {
			for (const animation of row.getAnimations()) animation.cancel();
		}
		const row = rows[from];
		const bounds = rows.map((item) => item.getBoundingClientRect());
		const height = bounds[from].height;
		active.current = {
			from,
			to: from,
			row,
			height,
			pointerId: event.pointerId,
			y: event.clientY,
			startY: event.clientY,
			startScroll: list.scrollTop,
			centers: bounds.map((item) => item.top + item.height / 2),
		};
		setPreview({ from, to: from, height });
	}

	function finish(event: PointerEvent<HTMLDivElement>) {
		const drag = active.current;
		if (!drag || drag.pointerId !== event.pointerId || !listRef.current) return;
		if (event.type === "pointerup") {
			drag.y = event.clientY;
			update(drag, listRef.current);
		} else {
			drag.to = drag.from;
		}
		// Sliding rows can pass under a stationary pointer during landing.
		// Wait for actual pointer movement before showing hover again.
		listRef.current.dataset.suppressHover = "";
		move(drag.from, drag.to);
		reset();
	}

	function shift(index: number) {
		if (!preview) return;
		const { from, to, height } = preview;
		if (from < index && index <= to) return `translateY(-${height}px)`;
		if (to <= index && index < from) return `translateY(${height}px)`;
	}

	function onPointerMove(event: PointerEvent<HTMLDivElement>) {
		const drag = active.current;
		if (drag?.pointerId === event.pointerId) drag.y = event.clientY;
		else if (!drag && event.pointerType !== "touch")
			delete event.currentTarget.dataset.suppressHover;
	}

	function gripProps(index: number) {
		return {
			onPointerDown: (event: PointerEvent<HTMLButtonElement>) =>
				start(event, index),
			onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
				const last = queue.length - 1;
				let next: number;
				switch (event.key) {
					case "Home":
						next = 0;
						break;
					case "End":
						next = last;
						break;
					case "ArrowUp":
						next = Math.max(0, index - 1);
						break;
					case "ArrowDown":
						next = Math.min(last, index + 1);
						break;
					default:
						return;
				}
				event.preventDefault();
				event.stopPropagation();
				if (active.current || next === index) return;
				move(index, next);
				listRef.current?.children[next]
					.querySelector<HTMLButtonElement>(".queue-item__grip")
					?.focus();
			},
		};
	}

	const listProps = {
		ref: listRef,
		onPointerMove,
		onPointerUp: finish,
		onPointerCancel: finish,
		onLostPointerCapture: finish,
	};
	return { listProps, preview, announcement, shift, gripProps };
}
