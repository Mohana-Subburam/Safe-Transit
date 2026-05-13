// src/utils/appConstants.js — all hardcoded UI strings and constants

export const AUTH = {
  WELCOME_BACK:           "Welcome back",
  SIGN_IN_TITLE:          "Sign in to SafeTransit",
  SIGN_IN_SUB:            "Select your role and enter your credentials",
  SIGN_IN_BTN:            "Sign in →",
  SIGNING_IN:             "Signing in...",
  SIGN_IN_AS:             "Sign in as",
  NEW_PASSENGER:          "New passenger?",
  CREATE_FREE_ACCOUNT:    "Create a free account",
  JOIN_TAG:               "Join SafeTransit",
  CREATE_ACCOUNT_TITLE:   "Create your account",
  CREATE_ACCOUNT_SUB:     "Register to access passenger services",
  CREATE_ACCOUNT_BTN:     "Create account →",
  CREATING_ACCOUNT:       "Creating account...",
  ALREADY_HAVE_ACCOUNT:   "Already have an account?",
  SIGN_IN_LINK:           "Sign in to your account",
  EMAIL_REQUIRED:         "Email is required",
  PASSWORD_REQUIRED:      "Password is required",
  NAME_REQUIRED:          "Name is required",
  NAME_MIN:               "Name must be at least 2 characters",
  EMAIL_INVALID:          "Enter a valid email address",
  PASSWORD_MIN:           "Password must be at least 6 characters",
  PHONE_REQUIRED:         "Phone number is required",
  PHONE_INVALID:          "Enter a valid 10-digit phone number",
  LOGIN_FAILED:           "Login failed. Please check your credentials.",
  INVALID_CREDENTIALS:    "Invalid email or password.",
  ACCOUNT_CREATED:        "Account created! Redirecting to login...",
  ACCOUNT_CREATED_MSG:    "Account created! Please sign in.",
  SIGNUP_FAILED:          "Failed to create account. Please try again.",
};

export const BRANDING = {
  APP_NAME:              "SafeTransit",
  APP_SUBTITLE:          "Fleet Management",
  LOGIN_HEADLINE_1:      "On time.",
  LOGIN_HEADLINE_2:      "Every time.",
  LOGIN_DESC:            "Real-time fleet visibility, route scheduling and incident management for public transport authorities.",
  SIGNUP_HEADLINE_1:     "Your journey",
  SIGNUP_HEADLINE_2:     "starts here.",
  SIGNUP_DESC:           "Register as a passenger to track routes, submit incident reports, and stay connected with your transport network.",
  LOGIN_STAT_1_NUM:      "1,200+",
  LOGIN_STAT_1_LABEL:    "Active vehicles",
  LOGIN_STAT_2_NUM:      "340+",
  LOGIN_STAT_2_LABEL:    "Daily routes",
  LOGIN_STAT_3_NUM:      "98%",
  LOGIN_STAT_3_LABEL:    "On-time rate",
  SIGNUP_STAT_1_NUM:     "50K+",
  SIGNUP_STAT_1_LABEL:   "Daily passengers",
  SIGNUP_STAT_2_NUM:     "120+",
  SIGNUP_STAT_2_LABEL:   "Routes covered",
  SIGNUP_STAT_3_NUM:     "24/7",
  SIGNUP_STAT_3_LABEL:   "Live tracking",
};

// ── Local image paths ──────────────────────────

export const IMAGES = {
  LOGIN_SCENE:  "/assets/Login_image.png",
  SIGNUP_SCENE: "/assets/Signup_image.png",
  // Caption labels
  LOGIN_CAPTION:  "Route 42 — City Center Express",
  SIGNUP_CAPTION: "Join 50,000+ daily passengers",
  LOGIN_BADGE:    "ON TIME",
  SIGNUP_BADGE:   "FREE",
};

export const ROLE_OPTIONS = [
  { value: "ADMINISTRATOR",      label: "Administrator",      emoji: "🛡️", desc: "Full system access" },
  { value: "DRIVER",             label: "Driver",             emoji: "🚌", desc: "Routes & assignments" },
  { value: "DISPATCHER",         label: "Dispatcher",         emoji: "📡", desc: "Schedule management" },
  { value: "FLEET_MANAGER",      label: "Fleet Manager",      emoji: "🔧", desc: "Vehicles & maintenance" },
  { value: "OPERATIONS_MANAGER", label: "Operations Manager", emoji: "📊", desc: "KPIs & oversight" },
  { value: "COMPLIANCE_OFFICER", label: "Compliance Officer", emoji: "📋", desc: "Inspections & audits" },
  { value: "PASSENGER",          label: "Passenger",          emoji: "🧍", desc: "Passenger services" },
];

export const FIELDS = {
  FULL_NAME:         "Full name",
  EMAIL_ADDRESS:     "Email address",
  PASSWORD:          "Password",
  PHONE_NUMBER:      "Phone number",
  SEX:               "Sex",
  LICENCE:           "Licence number",
  EMERGENCY_CONTACT: "Emergency contact",
  ADDRESS:           "Address",
  BLOOD_GROUP:       "Blood group",
  STATUS:            "Status",
  SHOW:              "Show",
  HIDE:              "Hide",
  SELECT:            "Select",
};

export const BUTTONS = {
  CANCEL:     "Cancel",
  SAVE:       "Save Changes",
  SAVING:     "Saving...",
  DELETE:     "Delete",
  DELETING:   "Deleting...",
  EDIT:       "Edit",
  ADD_DRIVER: "+ Add Driver",
  LOGOUT:     "Logout",
};

export const TOAST = {
  DRIVER_CREATED: "Driver created successfully",
  DRIVER_UPDATED: "Driver updated successfully",
  DRIVER_DELETED: "Driver deleted successfully",
  DRIVER_FAILED:  "Failed to load drivers",
  CREATE_FAILED:  "Failed to create driver",
  UPDATE_FAILED:  "Failed to update driver",
  DELETE_FAILED:  "Failed to delete driver",
};

export const NAV_LABELS = {
  DASHBOARD:       "Dashboard",
  DRIVERS:         "Drivers",
  VEHICLES:        "Vehicles",
  DISPATCHERS:     "Dispatchers",
  FLEET_MANAGERS:  "Fleet Managers",
  OPS_MANAGERS:    "Ops Managers",
  COMPLIANCE:      "Compliance Officers",
  PASSENGERS:      "Passengers",
  ROUTES:          "Routes",
  ROUTE_SCHEDULES: "Route Schedules",
  ASSIGNMENTS:     "Assignments",
  INSPECTIONS:     "Inspections",
  KPIS:            "KPIs",
  MAINT_PLANS:     "Maint. Plans",
  MAINT_RECORDS:   "Maint. Records",
  ADMINISTRATOR:   "Administrator",
  WELCOME_BACK:    "Welcome back",
};

export const DELETE_MODAL = {
  TITLE:   "Delete Driver",
  MESSAGE: "Are you sure you want to delete",
  WARNING: "This action cannot be undone.",
};

export const TABLE_HEADERS = {
  DRIVER:      "Driver",
  PHONE:       "Phone",
  LICENCE:     "Licence",
  BLOOD_GROUP: "Blood Group",
  SEX:         "Sex",
  STATUS:      "Status",
  ACTIONS:     "Actions",
};

export const STATUS_FILTERS = ["ALL", "ACTIVE", "INACTIVE", "SUSPENDED", "TERMINATED"];

export const SEX_OPTIONS = [
  { value: "MALE",   label: "Male" },
  { value: "FEMALE", label: "Female" },
  { value: "OTHER",  label: "Other" },
];

export const DRIVER_STATUS_OPTIONS = [
  { value: "ACTIVE",     label: "Active" },
  { value: "INACTIVE",   label: "Inactive" },
  { value: "SUSPENDED",  label: "Suspended" },
  { value: "TERMINATED", label: "Terminated" },
];

export const EMPTY_STATE = {
  DRIVERS_ICON:  "🚌",
  DRIVERS_TITLE: "No drivers found",
  DRIVERS_SEARCH:"Try a different search term",
  DRIVERS_EMPTY: "Click '+ Add Driver' to get started",
};

export const DIVIDER = {
  NEW_TO_SAFETRANSIT: "new to safetransit?",
  ALREADY_REGISTERED: "already registered?",
  PASSENGER:          "passenger?",
};
// Add these to the bottom of src/utils/Appconstants.js

export const API_BASE_URL = "http://localhost:9090";

export const ROLES = {
  ADMIN:              "ADMINISTRATOR",
  PASSENGER:          "PASSENGER",
  DRIVER:             "DRIVER",
  DISPATCHER:         "DISPATCHER",
  FLEET_MANAGER:      "FLEET_MANAGER",
  OPERATIONS_MANAGER: "OPERATIONS_MANAGER",
  COMPLIANCE_OFFICER: "COMPLIANCE_OFFICER",
  AUDITOR:            "AUDITOR",
};

export const ROUTES = {
  LOGIN:                "/login",
  ADMIN_DASHBOARD:      "/admin/dashboard",
  DISPATCHER_DASHBOARD: "/dispatcher/dashboard",
  FLEET_DASHBOARD:      "/fleet/dashboard",
  DRIVER_DASHBOARD:     "/driver/dashboard",
  OPS_DASHBOARD:        "/ops/dashboard",
  PASSENGER_DASHBOARD:  "/passenger/dashboard",
  COMPLIANCE_DASHBOARD: "/compliance/dashboard",
  DRIVERS:              "/admin/drivers",
  VEHICLES:             "/admin/vehicles",
  DISPATCHERS:          "/admin/dispatchers",
  FLEET_MANAGERS:       "/admin/fleet-managers",
  COMPLIANCE_OFFICERS:  "/admin/compliance-officers",
  OPS_MANAGERS:         "/admin/operations-managers",
  PASSENGERS_LIST:      "/admin/passengers",
  ROUTES_LIST:          "/admin/routes",
  ROUTE_SCHEDULES:      "/admin/route-schedules",
  DRIVER_ASSIGNMENTS:   "/admin/driver-assignments",
  INSPECTION_RECORDS:   "/admin/inspection-records",
  KPIS:                 "/admin/kpis",
  MAINTENANCE_PLANS:    "/admin/maintenance-plans",
  MAINTENANCE_RECORDS:  "/admin/maintenance-records",
};

export const ROLE_DASHBOARD_MAP = {
  ADMINISTRATOR:      "/admin/dashboard",
  DISPATCHER:         "/dispatcher/dashboard",
  FLEET_MANAGER:      "/fleet/dashboard",
  DRIVER:             "/driver/dashboard",
  OPERATIONS_MANAGER: "/ops/dashboard",
  PASSENGER:          "/passenger/dashboard",
  COMPLIANCE_OFFICER: "/compliance/dashboard",
  AUDITOR:            "/compliance/dashboard",
};

export const STATUS_COLORS = {
  ACTIVE:         "green",
  INACTIVE:       "gray",
  SUSPENDED:      "orange",
  TERMINATED:     "red",
  ASSIGNED:       "blue",
  COMPLETED:      "green",
  CANCELLED:      "red",
  PLANNED:        "blue",
  IN_PROGRESS:    "orange",
  SCHEDULED:      "blue",
  SUBMITTED:      "blue",
  VERIFIED:       "green",
  IN_MAINTENANCE: "orange",
  RETIRED:        "gray",
  PAUSED:         "orange",
};