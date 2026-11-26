import { useState } from "react";
import "./Input.css";

import eyeIcon from "../../assets/icons/eye.svg";
import eyeOffIcon from "../../assets/icons/eye-off.svg";

export function Input({
    id,
    label,
    type = "text",
    placeholder,
    value,
    onChange,
    required = false,
}) {
    const [showPassword, setShowPassword] = useState(false);

    const isPasswordType = type === "password";
    const inputType = isPasswordType ? (showPassword ? "text" : "password") : type;

    return (
        <div className="cmp-field">
            {label && (
                <label htmlFor={id} className="cmp-field-label">
                {label}
                </label>
            )}

            <div className="cmp-field-wrapper">
                <input
                id={id}
                type={inputType}
                className={`cmp-field-input ${isPasswordType ? "cmp-field-input--password" : ""}`}
                placeholder={placeholder}
                value={value}
                onChange={onChange}
                required={required}
                />

                {isPasswordType && (
                    <button
                        type="button"
                        className="cmp-field-toggle"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                    >
                        <img
                        src={showPassword ? eyeOffIcon : eyeIcon}
                        alt=""
                        width={18}
                        height={18}
                        />
                    </button>
                )}
            </div>
        </div>
    )}