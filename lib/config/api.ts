/**
 * Centralized API Configuration
 * 
 * This file manages all API base URLs for the application.
 * Environment variables should be defined in .env.local
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_CORE_SERVICE_BASE_URL_API;

if (!API_BASE_URL) {
    throw new Error(
        "NEXT_PUBLIC_CORE_SERVICE_BASE_URL_API is not defined. Please set it in your .env.local file."
    );
}

export { API_BASE_URL };
