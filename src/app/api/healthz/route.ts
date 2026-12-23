import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextResponse } from "next/server";
import { getD1Database } from "@/lib/db/d1";

async function getWorkerVersion() {
  try {
    const { env } = await getCloudflareContext({ async: true });
    const metadata = (env as { CF_VERSION_METADATA?: { id: string } }).CF_VERSION_METADATA;
    if (metadata?.id) return metadata.id;
  } catch {
    // A standalone Next.js server has no Worker metadata.
  }
  return "local";
}

// Workers can return the Unix epoch during module initialization. Start the
// per-isolate clock inside the first health request, where time is available.
let firstProbeAt: number | undefined;

// CORS headers for cross-origin requests
const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

// Health check result type
type HealthStatus = "healthy" | "degraded" | "unhealthy";

interface HealthCheckResult {
  status: HealthStatus;
  statusCode: number;
  data: {
    status: HealthStatus;
    timestamp: string;
    uptime: number;
    responseTime: number;
    version: string;
    environment: {
      runtime: string;
      nodeVersion?: string;
      platform?: string;
    };
    checks: {
      database: {
        status: "ok" | "error" | "unavailable";
        message?: string;
        responseTime?: number;
      };
    };
    metrics?: {
      memoryUsage?: NodeJS.MemoryUsage;
    };
    error?: string;
  };
}

/**
 * Perform health check and return result with status code
 * This shared logic ensures GET and HEAD return consistent status codes
 */
async function performHealthCheck(): Promise<HealthCheckResult> {
  const startTime = Date.now();
  firstProbeAt ??= startTime;

  // Initialize health check response
  const health: HealthCheckResult["data"] = {
    status: "healthy",
    timestamp: new Date().toISOString(),
    uptime: Math.max(0, startTime - firstProbeAt),
    responseTime: 0,
    version: await getWorkerVersion(),
    environment: {
      runtime: "Cloudflare Workers",
      // These may not be available in all Workers environments
      ...(typeof process !== 'undefined' && process.version && { nodeVersion: process.version }),
      ...(typeof process !== 'undefined' && process.platform && { platform: process.platform }),
    },
    checks: {
      database: {
        status: "ok",
      },
    },
  };

  try {
    // Check database connectivity
    const dbStartTime = Date.now();
    try {
      const db = await getD1Database();
      if (db) {
        // Simple query to test database connectivity
        await db.prepare("SELECT 1").first();
        health.checks.database.status = "ok";
        health.checks.database.responseTime = Date.now() - dbStartTime;
      } else {
        // Database is critical infrastructure - mark as unhealthy if unavailable
        health.checks.database.status = "unavailable";
        health.checks.database.message = "Database binding not found";
        health.status = "unhealthy";
      }
    } catch {
      // Database is critical infrastructure - mark as unhealthy on error
      health.checks.database.status = "error";
      health.checks.database.message = "Database check failed";
      health.checks.database.responseTime = Date.now() - dbStartTime;
      health.status = "unhealthy";
    }

    // Add memory usage if available
    if (typeof process !== 'undefined' && process.memoryUsage) {
      health.metrics = {
        memoryUsage: process.memoryUsage(),
      };
    }

    // Calculate total response time
    health.responseTime = Date.now() - startTime;

    // Return appropriate status code based on health
    const statusCode = health.status === "unhealthy" ? 503 : 200;

    return {
      status: health.status,
      statusCode,
      data: health,
    };
  } catch {
    // If we hit a critical error, return unhealthy status
    health.status = "unhealthy";
    health.responseTime = Date.now() - startTime;
    health.error = "Health check failed";
    
    return {
      status: "unhealthy",
      statusCode: 503,
      data: health,
    };
  }
}

/**
 * Health check endpoint for monitoring
 * 
 * This endpoint provides a fast, lightweight health check that:
 * - Returns 200 status when the service is healthy
 * - Includes minimal diagnostics to avoid false positives
 * - Tests critical dependencies (database)
 * - Provides useful debugging information
 * 
 * Perfect for use with Uptime Kuma or other monitoring tools
 */
export async function GET() {
  const result = await performHealthCheck();
  
  return NextResponse.json(result.data, {
    status: result.statusCode,
    headers: {
      ...CORS_HEADERS,
      "Cache-Control": "no-cache, no-store, must-revalidate",
      "Content-Type": "application/json",
    },
  });
}

// Handle HEAD requests (some monitoring tools use HEAD for efficiency)
// Uses the same health check logic as GET to ensure consistent status codes
export async function HEAD() {
  const result = await performHealthCheck();
  
  return new NextResponse(null, {
    status: result.statusCode,
    headers: {
      ...CORS_HEADERS,
      "Cache-Control": "no-cache, no-store, must-revalidate",
    },
  });
}

// Handle OPTIONS for CORS
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: CORS_HEADERS,
  });
}
