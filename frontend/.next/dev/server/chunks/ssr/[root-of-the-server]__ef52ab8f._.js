module.exports = [
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/action-async-storage.external.js [external] (next/dist/server/app-render/action-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/action-async-storage.external.js", () => require("next/dist/server/app-render/action-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),
"[project]/frontend/lib/api.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "authApi",
    ()=>authApi,
    "budgetsApi",
    ()=>budgetsApi,
    "eventsApi",
    ()=>eventsApi,
    "profileApi",
    ()=>profileApi,
    "tasksApi",
    ()=>tasksApi,
    "vendorsApi",
    ()=>vendorsApi
]);
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
async function request(endpoint, options = {}) {
    const token = ("TURBOPACK compile-time falsy", 0) ? "TURBOPACK unreachable" : null;
    console.log("[v0] API Request:", endpoint);
    console.log("[v0] Token exists:", !!token);
    console.log("[v0] Token value (first 50 chars):", token?.substring(0, 50));
    const headers = {
        'Content-Type': 'application/json',
        ...token && {
            Authorization: `Bearer ${token}`
        },
        ...options.headers
    };
    console.log("[v0] Request headers:", headers);
    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            ...options,
            headers
        });
        const data = await response.json();
        console.log("[v0] Response status:", response.status);
        console.log("[v0] Response data:", data);
        if (!response.ok) {
            return {
                error: data.error || 'Something went wrong',
                status: response.status
            };
        }
        return {
            data,
            status: response.status
        };
    } catch (error) {
        console.log("[v0] Request error:", error);
        return {
            error: error instanceof Error ? error.message : 'Network error',
            status: 0
        };
    }
}
const authApi = {
    signup: (data)=>request('/api/auth/signup', {
            method: 'POST',
            body: JSON.stringify(data)
        }),
    login: (data)=>request('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify(data)
        }),
    getMe: ()=>request('/api/auth/me')
};
const tasksApi = {
    getTasks: ()=>request('/api/tasks'),
    createTask: (data)=>request('/api/tasks', {
            method: 'POST',
            body: JSON.stringify(data)
        }),
    updateTask: (id, data)=>request(`/api/tasks/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        }),
    deleteTask: (id)=>request(`/api/tasks/${id}`, {
            method: 'DELETE'
        })
};
const eventsApi = {
    getEvents: ()=>request('/api/events'),
    createEvent: (data)=>request('/api/events', {
            method: 'POST',
            body: JSON.stringify(data)
        }),
    updateEvent: (id, data)=>request(`/api/events/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        }),
    deleteEvent: (id)=>request(`/api/events/${id}`, {
            method: 'DELETE'
        })
};
const budgetsApi = {
    getBudgetSettings: ()=>request('/api/budgets/settings'),
    updateBudgetSettings: (total_budget)=>request('/api/budgets/settings', {
            method: 'PUT',
            body: JSON.stringify({
                total_budget
            })
        }),
    getBudgetItems: ()=>request('/api/budgets/items'),
    createBudgetItem: (data)=>request('/api/budgets/items', {
            method: 'POST',
            body: JSON.stringify(data)
        }),
    updateBudgetItem: (id, data)=>request(`/api/budgets/items/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        }),
    deleteBudgetItem: (id)=>request(`/api/budgets/items/${id}`, {
            method: 'DELETE'
        })
};
const vendorsApi = {
    getVendors: (filters = {})=>{
        const params = new URLSearchParams();
        if (filters.state) params.append('state', filters.state);
        if (filters.city) params.append('city', filters.city);
        if (filters.category) params.append('category', filters.category);
        if (filters.page) params.append('page', filters.page.toString());
        if (filters.per_page) params.append('per_page', filters.per_page.toString());
        const queryString = params.toString();
        return request(`/api/vendors${queryString ? `?${queryString}` : ''}`);
    },
    getVendor: (id)=>request(`/api/vendors/${id}`),
    getCategories: ()=>request('/api/vendors/categories'),
    getLocations: ()=>request('/api/vendors/locations'),
    createVendor: (data)=>request('/api/vendors', {
            method: 'POST',
            body: JSON.stringify(data)
        })
};
const profileApi = {
    getProfile: ()=>request('/api/profile'),
    updateProfile: (data)=>request('/api/profile', {
            method: 'PUT',
            body: JSON.stringify(data)
        }),
    updateProfilePicture: (profile_picture)=>request('/api/profile/picture', {
            method: 'PUT',
            body: JSON.stringify({
                profile_picture
            })
        })
};
}),
"[project]/frontend/contexts/auth-context.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "AuthProvider",
    ()=>AuthProvider,
    "useAuth",
    ()=>useAuth
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/frontend/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/frontend/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/frontend/lib/api.ts [app-ssr] (ecmascript)");
"use client";
;
;
;
const AuthContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["createContext"])(undefined);
function AuthProvider({ children }) {
    const [user, setUser] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [isLoading, setIsLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(true);
    const checkAuth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async ()=>{
        const token = localStorage.getItem("auth_token");
        console.log("[Auth] Checking auth, token exists:", !!token);
        if (!token) {
            setIsLoading(false);
            return;
        }
        const response = await __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["authApi"].getMe();
        console.log("[Auth] getMe response:", response);
        if (response.data?.user) {
            setUser(response.data.user);
            console.log("[Auth] User set:", response.data.user);
        } else {
            console.log("[Auth] Removing invalid token");
            localStorage.removeItem("auth_token");
            setUser(null);
        }
        setIsLoading(false);
    }, []);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        checkAuth();
    }, [
        checkAuth
    ]);
    const login = async (email, password)=>{
        console.log("[Auth] Attempting login for:", email);
        const response = await __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["authApi"].login({
            email,
            password
        });
        console.log("[Auth] Login response:", response);
        if (response.error) {
            return {
                success: false,
                error: response.error
            };
        }
        if (response.data) {
            console.log("[Auth] Storing token:", response.data.access_token);
            localStorage.setItem("auth_token", response.data.access_token);
            setUser(response.data.user);
            return {
                success: true
            };
        }
        return {
            success: false,
            error: "Unknown error"
        };
    };
    const signup = async (name, email, password, phone)=>{
        console.log("[Auth] Attempting signup for:", email);
        const response = await __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["authApi"].signup({
            name,
            email,
            password,
            phone
        });
        console.log("[Auth] Signup response:", response);
        if (response.error) {
            return {
                success: false,
                error: response.error
            };
        }
        if (response.data?.access_token) {
            console.log("[Auth] Storing token after signup:", response.data.access_token);
            localStorage.setItem("auth_token", response.data.access_token);
            setUser(response.data.user);
            return {
                success: true
            };
        }
        return {
            success: true
        };
    };
    const logout = ()=>{
        console.log("[Auth] Logging out");
        localStorage.removeItem("auth_token");
        setUser(null);
    };
    // Update user data locally (after profile update)
    const updateUser = (userData)=>{
        setUser((prevUser)=>{
            if (!prevUser) return null;
            return {
                ...prevUser,
                ...userData
            };
        });
    };
    // Refresh user data from server
    const refreshUser = async ()=>{
        const token = localStorage.getItem("auth_token");
        if (!token) return;
        const response = await __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["authApi"].getMe();
        if (response.data?.user) {
            setUser(response.data.user);
        }
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(AuthContext.Provider, {
        value: {
            user,
            isLoading,
            isAuthenticated: !!user,
            login,
            signup,
            logout,
            updateUser,
            refreshUser
        },
        children: children
    }, void 0, false, {
        fileName: "[project]/frontend/contexts/auth-context.tsx",
        lineNumber: 152,
        columnNumber: 5
    }, this);
}
function useAuth() {
    const context = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useContext"])(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}
}),
"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/dynamic-access-async-storage.external.js [external] (next/dist/server/app-render/dynamic-access-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/dynamic-access-async-storage.external.js", () => require("next/dist/server/app-render/dynamic-access-async-storage.external.js"));

module.exports = mod;
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__ef52ab8f._.js.map