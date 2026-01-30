(globalThis.TURBOPACK || (globalThis.TURBOPACK = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/lib/api.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "authApi",
    ()=>authApi,
    "budgetApi",
    ()=>budgetApi,
    "eventsApi",
    ()=>eventsApi,
    "tasksApi",
    ()=>tasksApi,
    "vendorsApi",
    ()=>vendorsApi
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/node_modules/next/dist/build/polyfills/process.js [app-client] (ecmascript)");
const API_BASE_URL = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
async function request(endpoint, options = {}) {
    const token = ("TURBOPACK compile-time truthy", 1) ? localStorage.getItem('auth_token') : "TURBOPACK unreachable";
    const headers = {
        'Content-Type': 'application/json',
        ...token && {
            Authorization: `Bearer ${token}`
        },
        ...options.headers
    };
    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            ...options,
            headers
        });
        const data = await response.json();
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
const tasksApi = {
    getTasks: ()=>request('/api/tasks'),
    createTask: (data)=>request('/api/tasks', {
            method: 'POST',
            body: JSON.stringify(data)
        }),
    updateTask: (taskId, data)=>request(`/api/tasks/${taskId}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        }),
    deleteTask: (taskId)=>request(`/api/tasks/${taskId}`, {
            method: 'DELETE'
        })
};
const eventsApi = {
    getEvents: ()=>request('/api/events'),
    createEvent: (data)=>request('/api/events', {
            method: 'POST',
            body: JSON.stringify(data)
        }),
    updateEvent: (eventId, data)=>request(`/api/events/${eventId}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        }),
    deleteEvent: (eventId)=>request(`/api/events/${eventId}`, {
            method: 'DELETE'
        })
};
const budgetApi = {
    getTotalBudget: ()=>request('/api/budget/total'),
    setTotalBudget: (totalBudget)=>request('/api/budget/total', {
            method: 'PUT',
            body: JSON.stringify({
                total_budget: totalBudget
            })
        }),
    getBudgetItems: ()=>request('/api/budget/items'),
    createBudgetItem: (data)=>request('/api/budget/items', {
            method: 'POST',
            body: JSON.stringify(data)
        }),
    updateBudgetItem: (itemId, data)=>request(`/api/budget/items/${itemId}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        }),
    deleteBudgetItem: (itemId)=>request(`/api/budget/items/${itemId}`, {
            method: 'DELETE'
        })
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/contexts/auth-context.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "AuthProvider",
    ()=>AuthProvider,
    "useAuth",
    ()=>useAuth
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/api.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature();
"use client";
;
;
const AuthContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createContext"])(undefined);
function AuthProvider({ children }) {
    _s();
    const [user, setUser] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [isLoading, setIsLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(true);
    const checkAuth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "AuthProvider.useCallback[checkAuth]": async ()=>{
            const token = localStorage.getItem('auth_token');
            if (!token) {
                setIsLoading(false);
                return;
            }
            const response = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["authApi"].getMe();
            if (response.data) {
                setUser(response.data);
            } else {
                localStorage.removeItem('auth_token');
            }
            setIsLoading(false);
        }
    }["AuthProvider.useCallback[checkAuth]"], []);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "AuthProvider.useEffect": ()=>{
            checkAuth();
        }
    }["AuthProvider.useEffect"], [
        checkAuth
    ]);
    const login = async (email, password)=>{
        const response = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["authApi"].login({
            email,
            password
        });
        if (response.error) {
            return {
                success: false,
                error: response.error
            };
        }
        if (response.data) {
            localStorage.setItem('auth_token', response.data.token);
            setUser(response.data.user);
            return {
                success: true
            };
        }
        return {
            success: false,
            error: 'Unknown error'
        };
    };
    const signup = async (name, email, password, phone)=>{
        const response = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["authApi"].signup({
            name,
            email,
            password,
            phone
        });
        if (response.error) {
            return {
                success: false,
                error: response.error
            };
        }
        return {
            success: true
        };
    };
    const logout = ()=>{
        localStorage.removeItem('auth_token');
        setUser(null);
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(AuthContext.Provider, {
        value: {
            user,
            isLoading,
            isAuthenticated: !!user,
            login,
            signup,
            logout
        },
        children: children
    }, void 0, false, {
        fileName: "[project]/contexts/auth-context.tsx",
        lineNumber: 80,
        columnNumber: 5
    }, this);
}
_s(AuthProvider, "UXO0MW8OFT5jrQH1+T8ZTvU2qWA=");
_c = AuthProvider;
function useAuth() {
    _s1();
    const context = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useContext"])(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
_s1(useAuth, "b9L3QQ+jgeyIrH0NfHrJ8nn7VMU=");
var _c;
__turbopack_context__.k.register(_c, "AuthProvider");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=_35d54c85._.js.map