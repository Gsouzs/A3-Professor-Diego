import "./Button.css";

export function Button({
    children,
    variant = "primary",
    fullWidth = false,
    type = "button",
    onClick,
    ...props
}) {
    const classes = [
        "cmp-btn",
        `cmp-btn--${variant}`,
        fullWidth ? "cmp-btn--full" : "",
    ].filter(Boolean).join(" ");

    return (
        <button
            className={classes}
            type={type}
            onClick={onClick}
            {...props}
        >
            {children}
        </button>
    );
}