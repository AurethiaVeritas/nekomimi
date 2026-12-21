import { useEffect, useRef } from "react";
import { useQueueReorder } from "./useQueueReorder";
import { useI18n } from "../lib/i18n";
import { usePlayer } from "./PlayerContext";
import PlayerIcon from "./PlayerIcon";

const OPEN_FOCUS_DELAY_MS = 320;

export default function QueuePanel({
	open,
	onClose,
}: {
	open: boolean;
	onClose: () => void;
}) {
	const { t } = useI18n();
	const { queue, current, playing, setIndex, removeAt, clear } =
		usePlayer();
	const panelRef = useRef<HTMLDivElement>(null);
	const { listProps, preview, announcement, shift, gripProps } = useQueueReorder(open);
	const closeRef = useRef<HTMLButtonElement>(null);
	const closeCallback = useRef(onClose);
	closeCallback.current = onClose;

	useEffect(() => {
		if (!open) return;
		const previous = document.activeElement as HTMLElement | null;
		const focusTimer = window.setTimeout(() => {
			if (!panelRef.current?.contains(document.activeElement))
				closeRef.current?.focus();
		}, OPEN_FOCUS_DELAY_MS);
		const handleKey = (event: KeyboardEvent) => {
			if (event.key === "Escape") {
				event.preventDefault();
				closeCallback.current();
			}
		};
		document.addEventListener("keydown", handleKey);
		return () => {
			window.clearTimeout(focusTimer);
			document.removeEventListener("keydown", handleKey);
			if (previous?.closest("[inert]"))
				document
					.querySelector<HTMLButtonElement>(".playerbar__expand")
					?.focus();
			else previous?.focus();
		};
	}, [open]);

	return (
		<>
			<div
				className={`playerbar__queue-backdrop ${open ? "is-open" : ""}`}
				onClick={onClose}
				aria-hidden="true"
			/>
			<div
				id="player-queue"
				data-no-ptr
				className={`playerbar-queue ${open ? "is-open" : ""}`}
				ref={panelRef}
				role="dialog"
				aria-label={t("Queue")}
				inert={!open}
				aria-hidden={!open}
			>
				<div className="playerbar__queue-header">
					<div>
						<h2>
							{t("Queue")} <span>{queue.length}</span>
						</h2>
						<p id="queue-help">
							{t("Drag to reorder · Use arrow keys on a handle")}
						</p>
					</div>
					<button
						type="button"
						className="playerbar__clear"
						onClick={clear}
						disabled={!queue.length}
					>
						{t("Clear All")}
					</button>
					<button
						ref={closeRef}
						type="button"
						className="player-control"
						onClick={onClose}
						aria-label={t("Close")}
					>
						<PlayerIcon name="close" />
					</button>
				</div>
				<div
					className={`playerbar__queue-list ${preview ? "is-reordering" : ""}`}
					{...listProps}
				>
					{queue.map((track, index) => (
						<div
							key={index}
							style={{ transform: shift(index) }}
							className={`queue-item ${index === current ? "queue-item--active" : ""} ${preview?.from === index ? "is-dragging" : ""}`}
						>
							<button
								type="button"
								className="player-control queue-item__grip"
								aria-label={`${t("Reorder")}: ${track.title || index + 1}`}
								aria-describedby="queue-help"
								{...gripProps(index)}
							>
								<PlayerIcon name="grip" />
							</button>
							<span className="queue-item__index">
								{index === current && playing ? (
									<PlayerIcon name="volume" />
								) : (
									String(index + 1).padStart(2, "0")
								)}
							</span>
							<button
								type="button"
								className="queue-item__title"
								onClick={() => setIndex(index)}
								title={track.title}
								aria-current={index === current ? "true" : undefined}
							>
								<span>{track.title || t("Untitled track")}</span>
								{index === current && (
									<small>{t(playing ? "Now playing" : "Selected track")}</small>
								)}
							</button>
							<button
								type="button"
								className="player-control queue-item__remove"
								onClick={() => removeAt(index)}
								aria-label={`${t("Remove")}: ${track.title || index + 1}`}
							>
								<PlayerIcon name="close" />
							</button>
						</div>
					))}
					{!queue.length && (
						<div className="playerbar__empty">
							<PlayerIcon name="queue" />
							<strong>{t("Queue is empty.")}</strong>
							<p>{t("Choose a track to start listening")}</p>
						</div>
					)}
				</div>
				<span className="playerbar__sr-only" role="status">
					{announcement}
				</span>
			</div>
		</>
	);
}
