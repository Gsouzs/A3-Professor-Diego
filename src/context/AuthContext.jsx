import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();

const USERS_KEYS = "users";
const CURRENT_USER_KEY = "current_user";

const DEFAULT_USERS = [
{
    id: 1,
    username: "Admin da Silva Santos",
    email: "admin@administrator.com",
    password: "admin123",
},
];

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => {
        const storedUser = localStorage.getItem(CURRENT_USER_KEY);
        return storedUser ? JSON.parse(storedUser) : null;
    });

    useEffect (() => {
        const existingUsers = localStorage.getItem(USERS_KEYS);
        if (!existingUsers) {
        localStorage.setItem(USERS_KEYS, JSON.stringify(DEFAULT_USERS));
        }
    }, []);


    function login(email, password) {
        const users = JSON.parse(localStorage.getItem(USERS_KEYS)) || DEFAULT_USERS;
        const foundUser = users.find(
            (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
        );
        if (foundUser) {
            const sessionData = { id: foundUser.id, name: foundUser.name, email: foundUser.email };
            localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(sessionData));
            setUser(foundUser);
            return { success: true };
        } else {
            return { success: false, message: "E-mail ou senha inválidos" };
        }
    }


    function register(name, email, password) {
        const users = JSON.parse(localStorage.getItem(USERS_KEYS)) || DEFAULT_USERS;

        const alreadyExists = users.some(
            (u) => u.email.toLowerCase() === email.toLowerCase()
        );

        if (alreadyExists) {
            return { success: false, message: "E-mail já cadastrado" };
        }

        const newUser = {
            id: users.length + 1,
            name,
            email,
            password,
        };

        const updatedUsers = [...users, newUser];
        localStorage.setItem(USERS_KEYS, JSON.stringify(updatedUsers));

        const sessionData = { id: newUser.id, name: newUser.name, email: newUser.email };
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(sessionData));
        setUser(sessionData);
        return { success: true };

    }

    function logout() {
        localStorage.removeItem(CURRENT_USER_KEY);
        setUser(null);
    }

    return (
        <AuthContext.Provider 
            value={{
                user,
                isAuthenticated: Boolean(user),
                login,
                register,
                logout
            }}
        >   
            {children}
        </AuthContext.Provider>     
    );
}


export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth deve ser usado dentro de um AuthProvider");
    }
    return context;
}