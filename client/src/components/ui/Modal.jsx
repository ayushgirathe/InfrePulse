import { useEffect, useRef } from "react";

import { X } from "lucide-react";

export default function Modal({
    title,
    subtitle,
    children,
    onClose,
    busy = false
}) {
    const dialogRef = useRef(null);

    useEffect(() => {
        const dialog = dialogRef.current;

        if (dialog && !dialog.open) {
            dialog.showModal();
        }

        return () => {
            if (dialog?.open) {
                dialog.close();
            }
        };
    }, []);

    return (
        <dialog
            ref={dialogRef}
            className="management-modal"
            aria-label={title}
            onCancel={event => {
                event.preventDefault();

                if (!busy) {
                    onClose();
                }
            }}
        >

            <div className="management-modal-header">

                <div>

                    <p className="technical-label">
                        InfraPulse / Configuration
                    </p>

                    <h2 className="text-lg font-semibold mt-1">
                        {title}
                    </h2>

                    {subtitle && (
                        <p className="text-xs text-muted mt-2">
                            {subtitle}
                        </p>
                    )}

                </div>

                <button
                    type="button"
                    className="management-icon-button"
                    aria-label="Close dialog"
                    disabled={busy}
                    onClick={onClose}
                >
                    <X size={18} />
                </button>

            </div>

            <div className="management-modal-content">
                {children}
            </div>

        </dialog>
    );
}