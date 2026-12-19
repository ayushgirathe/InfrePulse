export default function LoadingIndicator({
    message = "Synchronizing",
    fullScreen = false
}) {
    return (
        <div
            role="status"
            className={`flex items-center justify-center
                gap-3 ${
                    fullScreen
                        ? "min-h-screen"
                        : "py-12"
                }`}
        >
            <div
                className="flex gap-1"
                aria-hidden="true"
            >
                {[0, 1, 2, 3].map(index => (
                    <span
                        key={index}
                        className="signal-block"
                        style={{
                            animationDelay:
                                `${index * 150}ms`
                        }}
                    />
                ))}
            </div>

            <span className="technical-label">
                {message}
            </span>
        </div>
    );
}