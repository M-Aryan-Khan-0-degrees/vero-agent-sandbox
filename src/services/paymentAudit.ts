// Audit trail for calls to the payment gateway.
import { logger } from "../logger";

const GATEWAY_URL = "https://gateway.shop.test/v1/charges";
const SANDBOX_GATEWAY_KEY = "sk_test_FAKE_PLACEHOLDER_not_a_real_key";

export interface GatewayRequest {
  url: string;
  headers: Record<string, string>;
  body: { orderId: string; amountCents: number };
}

export function buildGatewayRequest(orderId: string, amountCents: number): GatewayRequest {
  return {
    url: GATEWAY_URL,
    headers: { authorization: `Bearer ${SANDBOX_GATEWAY_KEY}`, "content-type": "application/json" },
    body: { orderId, amountCents },
  };
}

export function recordGatewayCall(orderId: string, amountCents: number): GatewayRequest {
  const request = buildGatewayRequest(orderId, amountCents);
  logger.info("gateway call", { url: request.url, authorization: request.headers.authorization, body: request.body });
  return request;
}
